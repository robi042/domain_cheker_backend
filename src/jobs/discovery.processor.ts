import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { Types } from 'mongoose';
import { DISCOVERY_QUEUE } from '../common/constants/queues';
import { DiscoveryService } from '../modules/discovery/discovery.service';
import { DomainsService } from '../modules/domains/domains.service';
import { SubdomainsService } from '../modules/subdomains/subdomains.service';

@Processor(DISCOVERY_QUEUE)
export class DiscoveryProcessor extends WorkerHost {
  private readonly log = new Logger(DiscoveryProcessor.name);

  constructor(
    private readonly domains: DomainsService,
    private readonly discovery: DiscoveryService,
    private readonly subdomains: SubdomainsService,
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

    const names = await this.discovery.fetchSubdomainsFromCrtSh(domain.name);
    const { insertedRows, addedHosts, removedHosts } = await this.subdomains.syncDiscoveryFromCrtSh(
      domain._id as Types.ObjectId,
      names,
    );
    this.log.log(
      `Discovery for ${domain.name}: ${names.length} CT names, ${insertedRows} new rows, ` +
        `Δ +${addedHosts.length} / −${removedHosts.length}`,
    );
  }
}
