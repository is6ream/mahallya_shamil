import { Injectable, OnModuleInit } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import {
  Campaign,
  Donation,
  DonationPeriod,
  PaymentMethod,
  Referrer,
} from '../common/types';

@Injectable()
export class StorageService implements OnModuleInit {
  private campaign!: Campaign;
  private donations: Donation[] = [];
  private referrers: Referrer[] = [];

  onModuleInit(): void {
    this.seed();
  }

  getCampaign(): Campaign {
    return this.campaign;
  }

  getDonations(): Donation[] {
    return [...this.donations].sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    );
  }

  addDonation(donation: Omit<Donation, 'id' | 'createdAt'>): Donation {
    const record: Donation = {
      ...donation,
      id: uuidv4(),
      createdAt: new Date(),
    };

    this.donations.push(record);
    this.updateReferrerStats(record);
    return record;
  }

  getReferrers(): Referrer[] {
    return [...this.referrers].sort((a, b) => b.totalAmount - a.totalAmount);
  }

  findReferrerByPhone(phone: string): Referrer | undefined {
    return this.referrers.find((item) => item.phone === phone);
  }

  findReferrerByCode(code: string): Referrer | undefined {
    return this.referrers.find((item) => item.code === code);
  }

  createReferrer(phone: string, name?: string): Referrer {
    const existing = this.findReferrerByPhone(phone);
    if (existing) return existing;

    const referrer: Referrer = {
      id: uuidv4(),
      code: this.generateReferralCode(),
      phone,
      name,
      invitedCount: 0,
      totalAmount: 0,
      createdAt: new Date(),
    };

    this.referrers.push(referrer);
    return referrer;
  }

  getCollectedAmount(): number {
    return this.donations.reduce((sum, item) => sum + item.amount, 0);
  }

  getPaymentsCount(): number {
    return this.donations.length;
  }

  getReferralAmount(code?: string): number {
    if (!code) return 0;

    const referrer = this.findReferrerByCode(code);
    return referrer?.totalAmount ?? 0;
  }

  private updateReferrerStats(donation: Donation): void {
    if (!donation.referralCode) return;

    const referrer = this.findReferrerByCode(donation.referralCode);
    if (!referrer) return;

    referrer.totalAmount += donation.amount;
    referrer.invitedCount += 1;
  }

  private generateReferralCode(): string {
    return Math.floor(10000000000 + Math.random() * 90000000000).toString();
  }

  private seed(): void {
    this.campaign = {
      id: 'shamil-main',
      title: 'Сбор на развитие махалли «Шамиль»',
      goalAmount: 500_000,
      monthlyGoal: 500_000,
    };

    const now = new Date();

    this.donations = [
      this.createSeedDonation(500, PaymentMethod.SBP, 0, 18, 45),
      this.createSeedDonation(2000, PaymentMethod.TPAY, 0, 12, 30),
      this.createSeedDonation(1000, PaymentMethod.SBP, 1, 21, 15),
      this.createSeedDonation(300, PaymentMethod.SBERPAY, 1, 9, 42),
      this.createSeedDonation(1500, PaymentMethod.CARD, 2, 16, 10),
      this.createSeedDonation(700, PaymentMethod.SBP, 3, 11, 5),
    ];

    this.referrers = [
      {
        id: uuidv4(),
        code: '28471930561',
        phone: '+79001112233',
        invitedCount: 12,
        totalAmount: 28_500,
        createdAt: new Date(now.getTime() - 45 * 86400000),
      },
      {
        id: uuidv4(),
        code: '28471930588',
        phone: '+79004445566',
        invitedCount: 5,
        totalAmount: 7_200,
        createdAt: new Date(now.getTime() - 38 * 86400000),
      },
    ];
  }

  private createSeedDonation(
    amount: number,
    paymentMethod: PaymentMethod,
    daysAgo: number,
    hours: number,
    minutes: number,
  ): Donation {
    const createdAt = new Date();
    createdAt.setDate(createdAt.getDate() - daysAgo);
    createdAt.setHours(hours, minutes, 0, 0);

    return {
      id: uuidv4(),
      amount,
      paymentMethod,
      period: DonationPeriod.ONCE,
      anonymous: true,
      createdAt,
    };
  }
}
