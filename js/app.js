const API_BASE = '/api';

const state = {
  page: 1,
  limit: 10,
  referralCode: new URLSearchParams(window.location.search).get('ref') ?? '',
};

const selectors = {
  heroGoal: document.querySelector('[data-hero-goal]'),
  heroRemaining: document.querySelector('[data-hero-remaining]'),
  progressFill: document.querySelector('[data-progress-fill]'),
  progressMarker: document.querySelector('[data-progress-marker]'),
  progressCollected: document.querySelector('[data-progress-collected]'),
  progressGoal: document.querySelector('[data-progress-goal]'),
  summaryGoal: document.querySelector('[data-summary-goal]'),
  summaryCollected: document.querySelector('[data-summary-collected]'),
  paymentsCount: document.querySelector('[data-payments-count]'),
  referralAmount: document.querySelector('[data-referral-amount]'),
  donationsList: document.querySelector('[data-donations-list]'),
  pagination: document.querySelector('[data-pagination]'),
  ratingList: document.querySelector('[data-rating-list]'),
  donateForm: document.querySelector('[data-donate-form]'),
  referralBtn: document.querySelector('[data-referral-btn]'),
  referralResult: document.querySelector('[data-referral-result]'),
  cookieBanner: document.querySelector('[data-cookie-banner]'),
  cookieAccept: document.querySelector('[data-cookie-accept]'),
};

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = Array.isArray(data.message)
      ? data.message.join(', ')
      : data.message ?? 'Ошибка запроса';
    throw new Error(message);
  }

  return data;
}

function renderCampaign(stats) {
  if (selectors.heroGoal) selectors.heroGoal.textContent = stats.monthlyGoalFormatted;
  if (selectors.heroRemaining) selectors.heroRemaining.textContent = stats.remainingFormatted;
  if (selectors.progressFill) selectors.progressFill.style.width = `${stats.progressPercent}%`;
  if (selectors.progressMarker) {
    selectors.progressMarker.style.left = `${stats.progressPercent}%`;
    selectors.progressMarker.textContent = `${stats.progressPercent}%`;
  }
  if (selectors.progressCollected) selectors.progressCollected.textContent = stats.collectedFormatted;
  if (selectors.progressGoal) selectors.progressGoal.textContent = stats.goalFormatted;
  if (selectors.summaryGoal) selectors.summaryGoal.textContent = stats.goalFormatted;
  if (selectors.summaryCollected) {
    selectors.summaryCollected.innerHTML = `${stats.collectedFormatted} <span class="heart">♥</span>`;
  }
  if (selectors.paymentsCount) selectors.paymentsCount.textContent = String(stats.paymentsCount);
  if (selectors.referralAmount) {
    selectors.referralAmount.innerHTML = `${stats.referralAmountFormatted} <a href="#" class="meta-item__link">Что это?</a>`;
  }
}

function renderDonations(pageData) {
  if (!selectors.donationsList) return;

  if (!pageData.items.length) {
    selectors.donationsList.innerHTML = '<p class="empty-state">Пожертвований пока нет</p>';
    return;
  }

  selectors.donationsList.innerHTML = pageData.items
    .map(
      (group) => `
        <div class="donations-group">
          <h3 class="donations-group__date">${group.dateLabel}</h3>
          <ul class="donations-group__items">
            ${group.items
              .map(
                (item) => `
                  <li class="donation-item">
                    <span class="donation-item__icon">✓</span>
                    <div class="donation-item__info">
                      <span class="donation-item__name">${item.displayName}</span>
                      <span class="donation-item__time">${item.time}</span>
                    </div>
                    <div class="donation-item__payment">
                      <span class="donation-item__amount">${item.amountFormatted}</span>
                      <span class="donation-item__method">${item.paymentMethodLabel}</span>
                    </div>
                  </li>
                `,
              )
              .join('')}
          </ul>
        </div>
      `,
    )
    .join('');

  renderPagination(pageData);
}

function renderPagination(pageData) {
  if (!selectors.pagination) return;

  const buttons = [];

  for (let page = 1; page <= pageData.totalPages; page += 1) {
    if (pageData.totalPages > 7 && page > 3 && page < pageData.totalPages - 2 && Math.abs(page - pageData.page) > 1) {
      continue;
    }

    buttons.push(`
      <button
        type="button"
        class="pagination__btn ${page === pageData.page ? 'pagination__btn--active' : ''}"
        data-page="${page}"
      >
        ${page}
      </button>
    `);
  }

  if (pageData.totalPages > 7) {
    buttons.splice(3, 0, '<span class="pagination__dots">···</span>');
  }

  if (pageData.page < pageData.totalPages) {
    buttons.push(`
      <button type="button" class="pagination__btn pagination__btn--next" data-page="${pageData.page + 1}">
        Далее
      </button>
    `);
  }

  selectors.pagination.innerHTML = buttons.join('');
}

function renderRating(items) {
  if (!selectors.ratingList) return;

  selectors.ratingList.innerHTML = items
    .map(
      (item) => `
        <li class="rating__item">
          <span class="rating__rank">${item.rank}</span>
          <div class="rating__user">
            <span class="rating__name">${item.displayName}</span>
            <span class="rating__days">${item.daysInGood} ${pluralDays(item.daysInGood)} в благом</span>
          </div>
          <div class="rating__stats">
            <span><strong>+ ${item.invitedCount}</strong> Пригласил</span>
            <span><strong>+ ${item.totalAmountFormatted}</strong> Платежей</span>
          </div>
        </li>
      `,
    )
    .join('');
}

function pluralDays(value) {
  const mod10 = value % 10;
  const mod100 = value % 100;

  if (mod10 === 1 && mod100 !== 11) return 'день';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'дня';
  return 'дней';
}

async function loadCampaign() {
  const query = state.referralCode ? `?ref=${encodeURIComponent(state.referralCode)}` : '';
  const stats = await apiRequest(`/campaign${query}`);
  renderCampaign(stats);
}

async function loadDonations(page = state.page) {
  state.page = page;
  const pageData = await apiRequest(`/donations?page=${page}&limit=${state.limit}`);
  renderDonations(pageData);
}

async function loadRating() {
  const items = await apiRequest('/referrals/rating');
  renderRating(items);
}

async function submitDonation(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const submitBtn = form.querySelector('[type="submit"]');
  const formData = new FormData(form);

  const payload = {
    amount: String(formData.get('amount') ?? ''),
    paymentMethod: formData.get('payment'),
    period: formData.get('period') ?? 'once',
    anonymous: formData.get('anonymous') === 'on',
    donorName: String(formData.get('name') ?? '').trim() || undefined,
    phone: String(formData.get('phone') ?? '').trim() || undefined,
    referralCode: state.referralCode || undefined,
  };

  submitBtn.disabled = true;
  submitBtn.textContent = 'Обработка...';

  try {
    await apiRequest('/donations', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    await Promise.all([loadCampaign(), loadDonations(1), loadRating()]);
    form.reset();
    form.querySelector('[name="amount"]').value = '1 000 ₽';
    form.querySelector('[name="period"][value="once"]').checked = true;
    form.querySelector('[name="payment"][value="sbp"]').checked = true;
    alert('Спасибо! Ваше пожертвование принято.');
  } catch (error) {
    alert(error.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Внести свой вклад';
  }
}

async function createReferralLink() {
  const phone = prompt('Введите номер телефона для получения реферальной ссылки:', '+7');
  if (!phone) return;

  try {
    const result = await apiRequest('/referrals/link', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    });

    if (selectors.referralResult) {
      selectors.referralResult.textContent = result.url;
      selectors.referralResult.hidden = false;
    }

    await navigator.clipboard.writeText(result.url);
    alert('Реферальная ссылка скопирована в буфер обмена.');
  } catch (error) {
    alert(error.message);
  }
}

function bindEvents() {
  selectors.donateForm?.addEventListener('submit', submitDonation);
  selectors.referralBtn?.addEventListener('click', createReferralLink);

  selectors.pagination?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-page]');
    if (!button) return;
    loadDonations(Number(button.dataset.page));
  });

  selectors.cookieAccept?.addEventListener('click', () => {
    if (selectors.cookieBanner) selectors.cookieBanner.hidden = true;
    localStorage.setItem('cookiesAccepted', '1');
  });
}

async function init() {
  if (localStorage.getItem('cookiesAccepted') && selectors.cookieBanner) {
    selectors.cookieBanner.hidden = true;
  }

  bindEvents();

  try {
    await Promise.all([loadCampaign(), loadDonations(), loadRating()]);
  } catch (error) {
    console.error('Не удалось загрузить данные:', error);
  }
}

init();
