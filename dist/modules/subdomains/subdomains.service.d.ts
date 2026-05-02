import { Model, Types } from 'mongoose';
import { DomainDocument } from '../domains/schemas/domain.schema';
import { SubdomainDocument, SubdomainStatus } from './schemas/subdomain.schema';
import { SubdomainChangeLogDocument } from './schemas/subdomain-change-log.schema';
import { CreateSubdomainDto } from './dto/create-subdomain.dto';
import { UpdateSubdomainDto } from './dto/update-subdomain.dto';
export declare class SubdomainsService {
    private readonly subModel;
    private readonly domainModel;
    private readonly changeLogModel;
    constructor(subModel: Model<SubdomainDocument>, domainModel: Model<DomainDocument>, changeLogModel: Model<SubdomainChangeLogDocument>);
    private normalizeName;
    listForUser(domainId: string, userId: string): Promise<SubdomainDocument[]>;
    create(dto: CreateSubdomainDto, userId: string): Promise<SubdomainDocument>;
    update(id: string, dto: UpdateSubdomainDto, userId: string): Promise<SubdomainDocument>;
    remove(id: string, userId: string): Promise<void>;
    findById(id: string): Promise<SubdomainDocument | null>;
    assertSubdomainOwnedByUser(subdomainId: string, userId: string): Promise<void>;
    assertDomainOwnedByUser(domainId: string, userId: string): Promise<DomainDocument>;
    listSubdomainIdsForDomain(domainId: string, userId: string): Promise<string[]>;
    syncDiscoveryFromCrtSh(domainId: Types.ObjectId, rawNames: string[]): Promise<{
        insertedRows: number;
        addedHosts: string[];
        removedHosts: string[];
    }>;
    listChangeLogsForDomain(domainId: string, userId: string, limit?: number): Promise<Array<Pick<SubdomainChangeLogDocument, 'domainId' | 'addedHosts' | 'removedHosts' | 'source'> & {
        createdAt?: Date;
    }>>;
    findAllIds(): Promise<string[]>;
    dashboardStats(userId: string): Promise<{
        totalDomains: number;
        totalSubdomains: number;
        expiringSoon: number;
        expired: number;
        expiryTimeline: {
            expired: number;
            due0to7Days: number;
            due8to30Days: number;
            beyond30Days: number;
            noExpiryData: number;
        };
    }>;
    updateSslFields(id: string, fields: {
        sslExpireAt?: Date | null;
        sslIssuedAt?: Date | null;
        sslIssuer?: string | null;
        sslHealthScore?: number | null;
        sslHealthStatus?: string | null;
        sslHealthBreakdown?: Record<string, unknown> | null;
        lastTlsPeerIp?: string | null;
        lastCheckedAt: Date;
        status: SubdomainStatus;
    }): Promise<void>;
    private isDup;
}
