import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { Queue } from 'bullmq';
import { SSL_CHECK_QUEUE } from '../common/constants/queues';
import { SubdomainsService } from '../modules/subdomains/subdomains.service';

@Injectable()
export class SslCronService {
  private readonly log = new Logger(SslCronService.name);

  constructor(
    @InjectQueue(SSL_CHECK_QUEUE) private readonly sslQueue: Queue,
    private readonly subdomains: SubdomainsService,
  ) {}

  /** Daily SSL checks — all subdomains enqueued (runs in workers, not HTTP). */
  @Cron(process.env.SSL_CRON_EXPRESSION || '0 0 * * *')
  async scheduleSslChecks(): Promise<void> {
    const ids = await this.subdomains.findAllIds();
    const day = new Date().toISOString().slice(0, 10);
    for (const id of ids) {
      await this.sslQueue.add(
        'check',
        { subdomainId: id },
        {
          jobId: `daily-ssl-${id}-${day}`,
          removeOnComplete: 1000,
          attempts: 3,
          backoff: { type: 'exponential', delay: 5000 },
        },
      );
    }
    this.log.log(`Queued ${ids.length} SSL check jobs for ${day}`);
  }
}
