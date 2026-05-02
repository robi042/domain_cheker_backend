import { Queue } from 'bullmq';
import { SubdomainsService } from '../modules/subdomains/subdomains.service';
export declare class SslCronService {
    private readonly sslQueue;
    private readonly subdomains;
    private readonly log;
    constructor(sslQueue: Queue, subdomains: SubdomainsService);
    scheduleSslChecks(): Promise<void>;
}
