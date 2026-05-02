import { WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { DiscoveryRunnerService } from '../modules/discovery/discovery-runner.service';
export declare class DiscoveryProcessor extends WorkerHost {
    private readonly runner;
    private readonly log;
    constructor(runner: DiscoveryRunnerService);
    process(job: Job<{
        domainId: string;
    }>): Promise<void>;
}
