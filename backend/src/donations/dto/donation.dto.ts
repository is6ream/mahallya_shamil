import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { DonationPeriod, PaymentMethod } from '../../common/types';

export class DonationsQueryDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit = 10;
}

export class CreateDonationDto {
  @IsString()
  amount!: string;

  @IsEnum(PaymentMethod)
  paymentMethod!: PaymentMethod;

  @IsEnum(DonationPeriod)
  period: DonationPeriod = DonationPeriod.ONCE;

  @IsBoolean()
  anonymous = false;

  @IsOptional()
  @IsString()
  donorName?: string;

  @IsOptional()
  @Matches(/^\+?[0-9\s()-]{10,18}$/, {
    message: 'Некорректный номер телефона',
  })
  phone?: string;

  @IsOptional()
  @IsString()
  referralCode?: string;
}
