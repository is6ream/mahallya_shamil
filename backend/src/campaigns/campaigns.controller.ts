import { Controller, Get, Query } from '@nestjs/common';
import { CampaignsService } from './campaigns.service';

@Controller('api/campaign')
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  @Get()
  getStats(@Query('ref') referralCode?: string) {
    return this.campaignsService.getStats(referralCode);
  }
}
