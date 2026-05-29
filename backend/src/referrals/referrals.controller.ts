import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import type { Request } from 'express';
import { ReferralsService } from './referrals.service';
import { CreateReferralDto } from './dto/create-referral.dto';

@Controller('api/referrals')
export class ReferralsController {
  constructor(private readonly referralsService: ReferralsService) {}

  @Get('rating')
  getRating() {
    return this.referralsService.getRating();
  }

  @Post('link')
  createLink(@Body() dto: CreateReferralDto, @Req() request: Request) {
    const protocol = request.protocol;
    const host = request.get('host') ?? 'localhost:3000';
    const baseUrl = `${protocol}://${host}/`;

    return this.referralsService.createLink(dto, baseUrl);
  }
}
