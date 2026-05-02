import { Model } from 'mongoose';
import { DomainDocument } from '../domains/schemas/domain.schema';
import { SubdomainDocument } from './schemas/subdomain.schema';
import type { AttackSurfaceGraphDto } from './attack-surface.types';
export declare class AttackSurfaceService {
    private readonly domainModel;
    private readonly subModel;
    constructor(domainModel: Model<DomainDocument>, subModel: Model<SubdomainDocument>);
    buildGraph(domainId: string, userId: string): Promise<AttackSurfaceGraphDto>;
}
