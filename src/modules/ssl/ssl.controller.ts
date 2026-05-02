import { Controller, Param, Post, UseGuards } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { SSL_CHECK_QUEUE } from '../../common/constants/queues';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { JwtUser } from '../../common/decorators/current-user.decorator';
import { SubdomainsService } from '../subdomains/subdomains.service';

@Controller('ssl')
@UseGuards(JwtAuthGuard)
export class SslController {
  constructor(
    @InjectQueue(SSL_CHECK_QUEUE) private readonly sslQueue: Queue,
    private readonly subdomains: SubdomainsService,
  ) {}

  /**
   * Enqueues one SSL job per subdomain under this domain — never runs TLS in the request.
   * Declared before `check/:subdomainId` so path `check/domain/...` is not captured as an id.
   */
  @Post('check/domain/:domainId')
  async queueCheckAllForDomain(
    @CurrentUser() user: JwtUser,
    @Param('domainId') domainId: string,
  ) {
    const ids = await this.subdomains.listSubdomainIdsForDomain(domainId, user.sub);
    const batchId = Date.now();
    for (let i = 0; i < ids.length; i++) {
      await this.sslQueue.add(
        'check',
        { subdomainId: ids[i] },
        { jobId: `ssl-${ids[i]}-${batchId}-${i}` },
      );
    }
    return {
      ok: true,
      message: `Queued ${ids.length} SSL check job(s)`,
      domainId,
      queued: ids.length,
    };
  }

  /** Enqueues SSL check only — never blocks on TLS. */
  @Post('check/:subdomainId')
  async queueCheck(
    @CurrentUser() user: JwtUser,
    @Param('subdomainId') subdomainId: string,
  ) {
    await this.subdomains.assertSubdomainOwnedByUser(subdomainId, user.sub);
    await this.sslQueue.add(
      'check',
      { subdomainId },
      { jobId: `ssl-${subdomainId}-${Date.now()}` },
    );
    return {
      ok: true,
      message: 'SSL check queued',
      subdomainId,
    };
  }
}
