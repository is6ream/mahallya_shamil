import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  Donation,
  DonationGroup,
  PAYMENT_METHOD_LABELS,
  PaginatedResult,
} from '../common/types';
import {
  formatCurrency,
  formatDateLabel,
  formatTime,
  parseAmount,
  startOfDay,
} from '../common/utils/format.util';
import { StorageService } from '../storage/storage.service';
import { CreateDonationDto, DonationsQueryDto } from './dto/donation.dto';
import { PaymentsService } from '../payments/payments.service';

export interface DonationViewModel {
  id: string;
  displayName: string;
  amount: number;
  amountFormatted: string;
  paymentMethod: string;
  paymentMethodLabel: string;
  time: string;
  createdAt: string;
}

export interface DonationGroupViewModel {
  dateLabel: string;
  dateKey: string;
  items: DonationViewModel[];
}

export interface DonationsPageResponse extends PaginatedResult<DonationGroupViewModel> {}

@Injectable()
export class DonationsService {
  constructor(
    private readonly storage: StorageService,
    private readonly paymentsService: PaymentsService,
  ) {}

  findAll(query: DonationsQueryDto): DonationsPageResponse {
    const donations = this.storage.getDonations();
    const total = donations.length;
    const totalPages = Math.max(1, Math.ceil(total / query.limit));
    const page = Math.min(query.page, totalPages);
    const start = (page - 1) * query.limit;
    const pageItems = donations.slice(start, start + query.limit);
    const groups = this.groupDonations(pageItems);

    return {
      items: groups.map((group) => this.toGroupViewModel(group)),
      total,
      page,
      limit: query.limit,
      totalPages,
    };
  }

  async create(dto: CreateDonationDto): Promise<{
    donation: DonationViewModel;
    paymentUrl: string;
    collectedAmount: number;
    paymentsCount: number;
  }> {
    if (!dto.anonymous && !dto.donorName?.trim()) {
      throw new BadRequestException('Укажите имя или выберите анонимное пожертвование');
    }

    let amount: number;

    try {
      amount = parseAmount(dto.amount);
    } catch {
      throw new BadRequestException('Некорректная сумма пожертвования');
    }

    if (dto.referralCode) {
      const referrer = this.storage.findReferrerByCode(dto.referralCode);
      if (!referrer) {
        throw new NotFoundException('Реферальная ссылка не найдена');
      }
    }

    const payment = await this.paymentsService.createPayment({
      amount,
      method: dto.paymentMethod,
    });

    const donation = this.storage.addDonation({
      amount,
      paymentMethod: dto.paymentMethod,
      period: dto.period,
      anonymous: dto.anonymous,
      donorName: dto.anonymous ? undefined : dto.donorName?.trim(),
      phone: dto.phone?.trim(),
      referralCode: dto.referralCode,
    });

    return {
      donation: this.toViewModel(donation),
      paymentUrl: payment.paymentUrl,
      collectedAmount: this.storage.getCollectedAmount(),
      paymentsCount: this.storage.getPaymentsCount(),
    };
  }

  private groupDonations(donations: Donation[]): DonationGroup[] {
    const map = new Map<string, DonationGroup>();

    for (const donation of donations) {
      const dateKey = startOfDay(donation.createdAt).toISOString();
      const existing = map.get(dateKey);

      if (existing) {
        existing.items.push(donation);
        continue;
      }

      map.set(dateKey, {
        dateKey,
        dateLabel: formatDateLabel(donation.createdAt),
        items: [donation],
      });
    }

    return [...map.values()];
  }

  private toGroupViewModel(group: DonationGroup): DonationGroupViewModel {
    return {
      dateKey: group.dateKey,
      dateLabel: group.dateLabel,
      items: group.items.map((item) => this.toViewModel(item)),
    };
  }

  private toViewModel(donation: Donation): DonationViewModel {
    return {
      id: donation.id,
      displayName: donation.anonymous
        ? 'Анонимное пожертвование'
        : donation.donorName ?? 'Благотворитель',
      amount: donation.amount,
      amountFormatted: formatCurrency(donation.amount),
      paymentMethod: donation.paymentMethod,
      paymentMethodLabel: PAYMENT_METHOD_LABELS[donation.paymentMethod],
      time: formatTime(donation.createdAt),
      createdAt: donation.createdAt.toISOString(),
    };
  }
}
