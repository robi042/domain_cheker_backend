import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import { Model } from 'mongoose';
import { DiscoveryRunnerService } from '../discovery/discovery-runner.service';
import { DomainDocument } from './schemas/domain.schema';
import { CreateDomainDto } from './dto/create-domain.dto';
export declare class DomainsService {
    private readonly domainModel;
    private readonly discoveryQueue;
    private readonly intelQueue;
    private readonly config;
    private readonly discoveryRunner;
    private readonly log;
    constructor(domainModel: Model<DomainDocument>, discoveryQueue: Queue, intelQueue: Queue, config: ConfigService, discoveryRunner: DiscoveryRunnerService);
    private discoveryRunsInline;
    private normalize;
    create(userId: string, dto: CreateDomainDto): Promise<DomainDocument>;
    list(userId: string): Promise<DomainDocument[]>;
    findForUser(id: string, userId: string): Promise<DomainDocument>;
    findById(id: string): Promise<DomainDocument | null>;
    triggerDiscovery(domainId: string, userId: string): Promise<{
        ok: boolean;
    }>;
    enqueueIntelligence(domainId: string): Promise<void>;
    saveIntelligence(domainId: string, intelligence: Record<string, unknown>): Promise<void>;
    triggerIntelligenceRefresh(domainId: string, userId: string): Promise<{
        ok: boolean;
    }>;
    getIntelligencePayload(domainId: string, userId: string): Promise<{
        id: string;
        name: string;
        intelligence: Record<string, unknown> | null;
    }>;
    private isDup;
}
