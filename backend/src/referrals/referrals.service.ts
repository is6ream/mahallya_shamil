import { Injectable } from '@nestjs/common';
import { daysSince, formatCurrency } from '../common/utils/format.util';
import { StorageService } from '../storage/storage.service';
import { CreateReferralDto } from './dto/create-referral.dto';

export interface ReferralRatingItem {
  rank: number;
  code: string;
  displayName: string;
  daysInGood: number;
  invitedCount: number;
  totalAmount: number;
  totalAmountFormatted: string;
}

@Injectable()
export class ReferralsService {
  constructor(private readonly storage: StorageService) {}

  getRating(): ReferralRatingItem[] {
    return this.storage.getReferrers().map((referrer, index) => ({
      rank: index + 1,
      code: referrer.code,
      displayName: `Аноним #${referrer.code}`,
      daysInGood: daysSince(referrer.createdAt),
      invitedCount: referrer.invitedCount,
      totalAmount: referrer.totalAmount,
      totalAmountFormatted: formatCurrency(referrer.totalAmount),
    }));
  }

  createLink(dto: CreateReferralDto, baseUrl: string) {
    const referrer = this.storage.createReferrer(dto.phone.trim(), dto.name?.trim());
    const url = new URL(baseUrl);
    url.searchParams.set('ref', referrer.code);

    return {
      code: referrer.code,
      url: url.toString(),
      displayName: referrer.name ?? `Аноним #${referrer.code}`,
    };
  }
}
