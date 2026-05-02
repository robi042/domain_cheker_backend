import { Global, Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import {
  DISCOVERY_QUEUE,
  DOMAIN_INTEL_QUEUE,
  NOTIFICATION_QUEUE,
  SSL_CHECK_QUEUE,
} from '../common/constants/queues';

@Global()
@Module({
  imports: [
    BullModule.registerQueue(
      { name: SSL_CHECK_QUEUE },
      { name: DISCOVERY_QUEUE },
      { name: NOTIFICATION_QUEUE },
      { name: DOMAIN_INTEL_QUEUE },
    ),
  ],
  exports: [BullModule],
})
export class QueuesModule {}
