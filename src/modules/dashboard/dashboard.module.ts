import { Module } from '@nestjs/common';
import { SubdomainsModule } from '../subdomains/subdomains.module';
import { DashboardController } from './dashboard.controller';

@Module({
  imports: [SubdomainsModule],
  controllers: [DashboardController],
})
export class DashboardModule {}
