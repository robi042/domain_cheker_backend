import type { JwtUser } from '../../common/decorators/current-user.decorator';
import { AttackSurfaceService } from './attack-surface.service';
import { SubdomainsService } from './subdomains.service';
import { CreateSubdomainDto } from './dto/create-subdomain.dto';
import { UpdateSubdomainDto } from './dto/update-subdomain.dto';
export declare class SubdomainsController {
    private readonly subdomains;
    private readonly attackSurface;
    constructor(subdomains: SubdomainsService, attackSurface: AttackSurfaceService);
    attackSurfaceGraph(user: JwtUser, domainId: string): Promise<import("./attack-surface.types").AttackSurfaceGraphDto>;
    listChanges(user: JwtUser, domainId: string, limit?: string): Promise<(Pick<import("mongoose").Document<unknown, {}, import("./schemas/subdomain-change-log.schema").SubdomainChangeLog, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/subdomain-change-log.schema").SubdomainChangeLog & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, "source" | "domainId" | "addedHosts" | "removedHosts"> & {
        createdAt?: Date;
    })[]>;
    list(user: JwtUser, domainId: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/subdomain.schema").Subdomain, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/subdomain.schema").Subdomain & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    create(user: JwtUser, dto: CreateSubdomainDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/subdomain.schema").Subdomain, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/subdomain.schema").Subdomain & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    update(user: JwtUser, id: string, dto: UpdateSubdomainDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/subdomain.schema").Subdomain, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/subdomain.schema").Subdomain & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    remove(user: JwtUser, id: string): Promise<{
        ok: boolean;
    }>;
}
