export function formatCurrency(amount: number): string {
  return `${amount.toLocaleString('ru-RU')} ₽`;
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateLabel(date: Date, now = new Date()): string {
  const today = startOfDay(now);
  const target = startOfDay(date);
  const diffDays = Math.round((today.getTime() - target.getTime()) / 86400000);

  if (diffDays === 0) return 'Сегодня';
  if (diffDays === 1) return 'Вчера';

  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
  });
}

export function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export function daysSince(date: Date, now = new Date()): number {
  const diff = startOfDay(now).getTime() - startOfDay(date).getTime();
  return Math.max(1, Math.round(diff / 86400000));
}

export function parseAmount(value: string | number): number {
  if (typeof value === 'number') return value;

  const digits = value.replace(/[^\d]/g, '');
  const amount = Number.parseInt(digits, 10);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Некорректная сумма пожертвования');
  }

  return amount;
}

export function calcProgress(collected: number, goal: number): number {
  if (goal <= 0) return 0;
  return Math.min(100, Math.round((collected / goal) * 100));
}
