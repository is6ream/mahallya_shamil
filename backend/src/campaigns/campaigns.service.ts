import { Injectable } from '@nestjs/common';
import { calcProgress, formatCurrency } from '../common/utils/format.util';
import { StorageService } from '../storage/storage.service';

export interface CampaignStatsResponse {
  id: string;
  title: string;
  goalAmount: number;
  monthlyGoal: number;
  collectedAmount: number;
  remainingAmount: number;
  progressPercent: number;
  paymentsCount: number;
  referralAmount: number;
  goalFormatted: string;
  monthlyGoalFormatted: string;
  collectedFormatted: string;
  remainingFormatted: string;
  referralAmountFormatted: string;
}

@Injectable()
export class CampaignsService {
  constructor(private readonly storage: StorageService) {}

  getStats(referralCode?: string): CampaignStatsResponse {
    const campaign = this.storage.getCampaign();
    const collectedAmount = this.storage.getCollectedAmount();
    const remainingAmount = Math.max(campaign.goalAmount - collectedAmount, 0);

    const referralAmount = this.storage.getReferralAmount(referralCode);

    return {
      id: campaign.id,
      title: campaign.title,
      goalAmount: campaign.goalAmount,
      monthlyGoal: campaign.monthlyGoal,
      collectedAmount,
      remainingAmount,
      progressPercent: calcProgress(collectedAmount, campaign.goalAmount),
      paymentsCount: this.storage.getPaymentsCount(),
      referralAmount,
      goalFormatted: formatCurrency(campaign.goalAmount),
      monthlyGoalFormatted: formatCurrency(campaign.monthlyGoal),
      collectedFormatted: formatCurrency(collectedAmount),
      remainingFormatted: formatCurrency(remainingAmount),
      referralAmountFormatted: formatCurrency(referralAmount),
    };
  }
}
