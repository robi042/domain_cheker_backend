import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { DOMAIN_INTEL_QUEUE } from '../common/constants/queues';
import { DomainIntelligenceService } from '../modules/domains/domain-intelligence.service';
import { DomainsService } from '../modules/domains/domains.service';

@Processor(DOMAIN_INTEL_QUEUE)
export class DomainIntelligenceProcessor extends WorkerHost {
  private readonly log = new Logger(DomainIntelligenceProcessor.name);

  constructor(
    private readonly domains: DomainsService,
    private readonly intelligence: DomainIntelligenceService,
  ) {
    super();
  }

  async process(job: Job<{ domainId: string }>): Promise<void> {
    const { domainId } = job.data;
    const domain = await this.domains.findById(domainId);
    if (!domain) {
      this.log.warn(`Domain ${domainId} not found`);
      return;
    }

    try {
      const snapshot = await this.intelligence.collect(domain.name);
      await this.domains.saveIntelligence(domainId, snapshot as Record<string, unknown>);
      this.log.log(`Intelligence saved for ${domain.name}`);
    } catch (e) {
      this.log.error(
        `Intelligence failed for ${domain.name}: ${e instanceof Error ? e.message : e}`,
      );
      throw e;
    }
  }
}
