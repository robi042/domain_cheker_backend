import { WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { DomainIntelligenceService } from '../modules/domains/domain-intelligence.service';
import { DomainsService } from '../modules/domains/domains.service';
export declare class DomainIntelligenceProcessor extends WorkerHost {
    private readonly domains;
    private readonly intelligence;
    private readonly log;
    constructor(domains: DomainsService, intelligence: DomainIntelligenceService);
    process(job: Job<{
        domainId: string;
    }>): Promise<void>;
}
