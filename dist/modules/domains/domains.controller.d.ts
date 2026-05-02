import type { JwtUser } from '../../common/decorators/current-user.decorator';
import { DomainsService } from './domains.service';
import { CreateDomainDto } from './dto/create-domain.dto';
export declare class DomainsController {
    private readonly domains;
    private readonly log;
    constructor(domains: DomainsService);
    create(user: JwtUser, dto: CreateDomainDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        discovery: string;
    }>;
    list(user: JwtUser): Promise<import("./schemas/domain.schema").DomainDocument[]>;
    getIntelligence(user: JwtUser, id: string): Promise<{
        id: string;
        name: string;
        intelligence: Record<string, unknown> | null;
    }>;
    refreshIntelligence(user: JwtUser, id: string): Promise<{
        ok: boolean;
    }>;
    triggerScan(user: JwtUser, id: string): Promise<{
        ok: boolean;
    }>;
}
