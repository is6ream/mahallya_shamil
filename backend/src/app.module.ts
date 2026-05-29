import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { CampaignsModule } from './campaigns/campaigns.module';
import { DonationsModule } from './donations/donations.module';
import { ReferralsModule } from './referrals/referrals.module';
import { StorageModule } from './storage/storage.module';

@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', '..'),
      exclude: ['/api/(.*)'],
    }),
    StorageModule,
    CampaignsModule,
    DonationsModule,
    ReferralsModule,
  ],
})
export class AppModule {}
