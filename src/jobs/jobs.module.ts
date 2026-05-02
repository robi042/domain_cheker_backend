import { Module } from '@nestjs/common';
import { QueuesModule } from '../queues/queues.module';
import { DiscoveryModule } from '../modules/discovery/discovery.module';
import { DomainsModule } from '../modules/domains/domains.module';
import { NotificationsModule } from '../modules/notifications/notifications.module';
import { SslModule } from '../modules/ssl/ssl.module';
import { SubdomainsModule } from '../modules/subdomains/subdomains.module';
import { DomainIntelligenceProcessor } from './domain-intelligence.processor';
import { DiscoveryProcessor } from './discovery.processor';
import { NotificationProcessor } from './notification.processor';
import { SslCheckProcessor } from './ssl-check.processor';
import { SslCronService } from './ssl-cron.service';

@Module({
  imports: [
    QueuesModule,
    DomainsModule,
    DiscoveryModule,
    SubdomainsModule,
    SslModule,
    NotificationsModule,
  ],
  providers: [
    SslCheckProcessor,
    DiscoveryProcessor,
    DomainIntelligenceProcessor,
    NotificationProcessor,
    SslCronService,
  ],
})
export class JobsModule {}
