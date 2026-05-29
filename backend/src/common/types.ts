export enum PaymentMethod {
  SBP = 'sbp',
  CARD = 'card',
  SBERPAY = 'sberpay',
  TPAY = 'tpay',
}

export enum DonationPeriod {
  ONCE = 'once',
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
}

export interface Donation {
  id: string;
  amount: number;
  paymentMethod: PaymentMethod;
  period: DonationPeriod;
  anonymous: boolean;
  donorName?: string;
  phone?: string;
  referralCode?: string;
  createdAt: Date;
}

export interface Campaign {
  id: string;
  title: string;
  goalAmount: number;
  monthlyGoal: number;
}

export interface Referrer {
  id: string;
  code: string;
  phone: string;
  name?: string;
  invitedCount: number;
  totalAmount: number;
  createdAt: Date;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DonationGroup {
  dateLabel: string;
  dateKey: string;
  items: Donation[];
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  [PaymentMethod.SBP]: 'СБП',
  [PaymentMethod.CARD]: 'Картой онлайн',
  [PaymentMethod.SBERPAY]: 'SberPay',
  [PaymentMethod.TPAY]: 'T-Pay',
};
