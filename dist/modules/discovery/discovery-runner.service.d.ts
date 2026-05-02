import { Model } from 'mongoose';
import { DomainDocument } from '../domains/schemas/domain.schema';
import { SubdomainsService } from '../subdomains/subdomains.service';
import { DiscoveryService } from './discovery.service';
export declare class DiscoveryRunnerService {
    private readonly domainModel;
    private readonly discovery;
    private readonly subdomains;
    private readonly log;
    constructor(domainModel: Model<DomainDocument>, discovery: DiscoveryService, subdomains: SubdomainsService);
    runForDomainId(domainId: string): Promise<void>;
}
