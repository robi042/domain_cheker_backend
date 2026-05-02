import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { DISCOVERY_QUEUE } from '../common/constants/queues';
import { DiscoveryRunnerService } from '../modules/discovery/discovery-runner.service';

@Processor(DISCOVERY_QUEUE)
export class DiscoveryProcessor extends WorkerHost {
  private readonly log = new Logger(DiscoveryProcessor.name);

  constructor(private readonly runner: DiscoveryRunnerService) {
    super();
  }

  async process(job: Job<{ domainId: string }>): Promise<void> {
    const { domainId } = job.data;
    this.log.log(`Processing discovery-queue job id=${job.id} domainId=${domainId}`);
    await this.runner.runForDomainId(domainId);
  }
}
