import { Queue } from 'bullmq';
import type { JwtUser } from '../../common/decorators/current-user.decorator';
import { SubdomainsService } from '../subdomains/subdomains.service';
export declare class SslController {
    private readonly sslQueue;
    private readonly subdomains;
    constructor(sslQueue: Queue, subdomains: SubdomainsService);
    queueCheckAllForDomain(user: JwtUser, domainId: string): Promise<{
        ok: boolean;
        message: string;
        domainId: string;
        queued: number;
    }>;
    queueCheck(user: JwtUser, subdomainId: string): Promise<{
        ok: boolean;
        message: string;
        subdomainId: string;
    }>;
}
