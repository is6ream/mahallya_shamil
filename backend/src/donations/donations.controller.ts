import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { DonationsService } from './donations.service';
import { CreateDonationDto, DonationsQueryDto } from './dto/donation.dto';

@Controller('api/donations')
export class DonationsController {
  constructor(private readonly donationsService: DonationsService) {}

  @Get()
  findAll(@Query() query: DonationsQueryDto) {
    return this.donationsService.findAll(query);
  }

  @Post()
  create(@Body() dto: CreateDonationDto) {
    return this.donationsService.create(dto);
  }
}
