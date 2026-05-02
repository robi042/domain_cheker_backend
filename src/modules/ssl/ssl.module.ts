import { Module } from '@nestjs/common';
import { SslService } from './ssl.service';
import { SslHealthService } from './ssl-health.service';
import { SslController } from './ssl.controller';
import { SubdomainsModule } from '../subdomains/subdomains.module';

@Module({
  imports: [SubdomainsModule],
  controllers: [SslController],
  providers: [SslService, SslHealthService],
  exports: [SslService, SslHealthService],
})
export class SslModule {}
