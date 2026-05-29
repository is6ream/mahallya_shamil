import { IsOptional, IsString, Matches } from 'class-validator';

export class CreateReferralDto {
  @Matches(/^\+?[0-9\s()-]{10,18}$/, {
    message: 'Некорректный номер телефона',
  })
  phone!: string;

  @IsOptional()
  @IsString()
  name?: string;
}
