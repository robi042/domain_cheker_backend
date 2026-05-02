import { WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { DiscoveryService } from '../modules/discovery/discovery.service';
import { DomainsService } from '../modules/domains/domains.service';
import { SubdomainsService } from '../modules/subdomains/subdomains.service';
export declare class DiscoveryProcessor extends WorkerHost {
    private readonly domains;
    private readonly discovery;
    private readonly subdomains;
    private readonly log;
    constructor(domains: DomainsService, discovery: DiscoveryService, subdomains: SubdomainsService);
    process(job: Job<{
        domainId: string;
    }>): Promise<void>;
}
