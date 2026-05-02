import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Domain, DomainDocument } from '../domains/schemas/domain.schema';
import {
  Subdomain,
  SubdomainDocument,
  SubdomainStatus,
} from './schemas/subdomain.schema';
import {
  SubdomainChangeLog,
  SubdomainChangeLogDocument,
} from './schemas/subdomain-change-log.schema';
import { CreateSubdomainDto } from './dto/create-subdomain.dto';
import { UpdateSubdomainDto } from './dto/update-subdomain.dto';

@Injectable()
export class SubdomainsService {
  constructor(
    @InjectModel(Subdomain.name) private readonly subModel: Model<SubdomainDocument>,
    @InjectModel(Domain.name) private readonly domainModel: Model<DomainDocument>,
    @InjectModel(SubdomainChangeLog.name)
    private readonly changeLogModel: Model<SubdomainChangeLogDocument>,
  ) {}

  private normalizeName(name: string): string {
    return name.trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0];
  }

  async listForUser(domainId: string, userId: string): Promise<SubdomainDocument[]> {
    const domain = await this.domainModel.findById(domainId).exec();
    if (!domain || domain.userId.toString() !== userId) {
      throw new NotFoundException('Domain not found');
    }
    return this.subModel.find({ domainId: new Types.ObjectId(domainId) }).sort({ name: 1 }).exec();
  }

  async create(dto: CreateSubdomainDto, userId: string): Promise<SubdomainDocument> {
    const domain = await this.domainModel.findById(dto.domainId).exec();
    if (!domain || domain.userId.toString() !== userId) {
      throw new NotFoundException('Domain not found');
    }
    const name = this.normalizeName(dto.name);
    try {
      const doc = new this.subModel({
        domainId: new Types.ObjectId(dto.domainId),
        name,
        status: 'active' as SubdomainStatus,
        source: 'manual',
      });
      return await doc.save();
    } catch (e: unknown) {
      if (this.isDup(e)) {
        throw new ConflictException('Subdomain already exists for this domain');
      }
      throw e;
    }
  }

  async update(
    id: string,
    dto: UpdateSubdomainDto,
    userId: string,
  ): Promise<SubdomainDocument> {
    const sub = await this.subModel.findById(id).exec();
    if (!sub) {
      throw new NotFoundException('Subdomain not found');
    }
    await this.assertDomainOwnedByUser(sub.domainId.toString(), userId);

    if (dto.name) {
      sub.name = this.normalizeName(dto.name);
    }
    try {
      return await sub.save();
    } catch (e: unknown) {
      if (this.isDup(e)) {
        throw new ConflictException('Subdomain name conflict');
      }
      throw e;
    }
  }

  async remove(id: string, userId: string): Promise<void> {
    const sub = await this.subModel.findById(id).exec();
    if (!sub) {
      throw new NotFoundException('Subdomain not found');
    }
    await this.assertDomainOwnedByUser(sub.domainId.toString(), userId);
    await this.subModel.deleteOne({ _id: sub._id }).exec();
  }

  async findById(id: string): Promise<SubdomainDocument | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    return this.subModel.findById(id).exec();
  }

  async assertSubdomainOwnedByUser(subdomainId: string, userId: string): Promise<void> {
    const sub = await this.findById(subdomainId);
    if (!sub) {
      throw new NotFoundException('Subdomain not found');
    }
    await this.assertDomainOwnedByUser(sub.domainId.toString(), userId);
  }

  async assertDomainOwnedByUser(domainId: string, userId: string): Promise<DomainDocument> {
    const domain = await this.domainModel.findById(domainId).exec();
    if (!domain || domain.userId.toString() !== userId) {
      throw new ForbiddenException('Access denied');
    }
    return domain;
  }

  /** Subdomain ids under a domain (after verifying the domain belongs to the user). */
  async listSubdomainIdsForDomain(domainId: string, userId: string): Promise<string[]> {
    await this.assertDomainOwnedByUser(domainId, userId);
    const rows = await this.subModel
      .find({ domainId: new Types.ObjectId(domainId) })
      .select('_id')
      .lean()
      .exec();
    return rows.map((r) => String(r._id));
  }

  /**
   * Sync crt.sh hostnames with inventory: upserts, CT drift (added/removed vs last poll),
   * optional change log (skipped on baseline first poll per domain).
   */
  async syncDiscoveryFromCrtSh(
    domainId: Types.ObjectId,
    rawNames: string[],
  ): Promise<{
    insertedRows: number;
    addedHosts: string[];
    removedHosts: string[];
  }> {
    const domain = await this.domainModel.findById(domainId).exec();
    if (!domain) {
      throw new NotFoundException('Domain not found');
    }

    const curr = [...new Set(rawNames.map((n) => n.trim().toLowerCase()))].sort((a, b) =>
      a.localeCompare(b),
    );
    const currSet = new Set(curr);
    const prevList = domain.lastCrtShSnapshot ?? [];
    const prev = new Set(prevList.map((n) => n.toLowerCase()));

    const addedHosts = curr.filter((n) => !prev.has(n));
    const removedHosts = [...prev].filter((n) => !currSet.has(n));
    const shouldLogDelta = prevList.length > 0;

    const now = new Date();
    const existingRows = await this.subModel.find({ domainId }).exec();
    const byName = new Map(existingRows.map((r) => [r.name, r]));

    let insertedRows = 0;
    for (const name of curr) {
      const row = byName.get(name);
      if (!row) {
        try {
          await this.subModel.create({
            domainId,
            name,
            status: 'active' as SubdomainStatus,
            source: 'discovery',
            lastSeenInDiscoveryAt: now,
          });
          insertedRows += 1;
        } catch {
          /* race duplicate */
        }
        continue;
      }
      const $set: Record<string, unknown> = {
        lastSeenInDiscoveryAt: now,
        absentFromDiscoverySince: null,
      };
      const src = row.source ?? 'discovery';
      if (src !== 'manual') {
        $set.source = 'discovery';
      }
      await this.subModel.updateOne({ _id: row._id }, { $set }).exec();
    }

    if (removedHosts.length > 0) {
      await this.subModel.updateMany(
        {
          domainId,
          name: { $in: removedHosts },
          $or: [{ source: 'discovery' }, { source: { $exists: false } }],
          absentFromDiscoverySince: { $exists: false },
        },
        { $set: { absentFromDiscoverySince: now } },
      ).exec();
    }

    if (shouldLogDelta && (addedHosts.length > 0 || removedHosts.length > 0)) {
      await this.changeLogModel.create({
        domainId,
        addedHosts,
        removedHosts,
        source: 'crt_sh',
      });
    }

    await this.domainModel
      .updateOne({ _id: domainId }, { $set: { lastCrtShSnapshot: curr } })
      .exec();

    return { insertedRows, addedHosts, removedHosts };
  }

  async listChangeLogsForDomain(
    domainId: string,
    userId: string,
    limit = 40,
  ): Promise<
    Array<
      Pick<
        SubdomainChangeLogDocument,
        'domainId' | 'addedHosts' | 'removedHosts' | 'source'
      > & { createdAt?: Date }
    >
  > {
    if (!Types.ObjectId.isValid(domainId)) {
      throw new BadRequestException('Invalid domainId');
    }
    await this.assertDomainOwnedByUser(domainId, userId);
    const lim = Number.isFinite(limit) ? Math.min(Math.max(limit, 1), 100) : 40;
    return this.changeLogModel
      .find({ domainId: new Types.ObjectId(domainId) })
      .sort({ createdAt: -1 })
      .limit(lim)
      .select('domainId addedHosts removedHosts source createdAt')
      .lean()
      .exec();
  }

  /** All subdomain ids for cron / bulk SSL enqueue */
  async findAllIds(): Promise<string[]> {
    const rows = await this.subModel.find().select('_id').lean().exec();
    return rows.map((r) => String(r._id));
  }

  async dashboardStats(userId: string): Promise<{
    totalDomains: number;
    totalSubdomains: number;
    expiringSoon: number;
    expired: number;
    /** Host counts by certificate horizon (for timeline UI). */
    expiryTimeline: {
      expired: number;
      due0to7Days: number;
      due8to30Days: number;
      beyond30Days: number;
      noExpiryData: number;
    };
  }> {
    const domains = await this.domainModel
      .find({ userId: new Types.ObjectId(userId) })
      .exec();
    const domainIds = domains.map((d) => d._id);
    const subs = await this.subModel.find({ domainId: { $in: domainIds } }).exec();
    const now = new Date();
    const in7 = new Date(now.getTime() + 7 * 86_400_000);
    let expiringSoon = 0;
    let expired = 0;
    let due8to30Days = 0;
    let beyond30Days = 0;
    let noExpiryData = 0;

    for (const s of subs) {
      const exp = s.sslExpireAt;
      if (!exp) {
        noExpiryData += 1;
        continue;
      }

      if (s.status === 'expired' || exp <= now) {
        expired += 1;
        continue;
      }

      if (exp <= in7) {
        expiringSoon += 1;
        continue;
      }

      const in30 = new Date(now.getTime() + 30 * 86_400_000);
      if (exp <= in30) {
        due8to30Days += 1;
      } else {
        beyond30Days += 1;
      }
    }

    return {
      totalDomains: domains.length,
      totalSubdomains: subs.length,
      expiringSoon,
      expired,
      expiryTimeline: {
        expired,
        due0to7Days: expiringSoon,
        due8to30Days,
        beyond30Days,
        noExpiryData,
      },
    };
  }

  async updateSslFields(
    id: string,
    fields: {
      sslExpireAt?: Date | null;
      sslIssuedAt?: Date | null;
      sslIssuer?: string | null;
      sslHealthScore?: number | null;
      sslHealthStatus?: string | null;
      sslHealthBreakdown?: Record<string, unknown> | null;
      lastTlsPeerIp?: string | null;
      lastCheckedAt: Date;
      status: SubdomainStatus;
    },
  ): Promise<void> {
    const $set: Record<string, unknown> = {
      lastCheckedAt: fields.lastCheckedAt,
      status: fields.status,
    };
    if (fields.sslExpireAt !== undefined) {
      $set.sslExpireAt = fields.sslExpireAt;
    }
    if (fields.sslIssuedAt !== undefined) {
      $set.sslIssuedAt = fields.sslIssuedAt;
    }
    if (fields.sslIssuer !== undefined) {
      $set.sslIssuer = fields.sslIssuer;
    }
    if (fields.sslHealthScore !== undefined) {
      $set.sslHealthScore = fields.sslHealthScore;
    }
    if (fields.sslHealthStatus !== undefined) {
      $set.sslHealthStatus = fields.sslHealthStatus;
    }
    if (fields.sslHealthBreakdown !== undefined) {
      $set.sslHealthBreakdown = fields.sslHealthBreakdown;
    }
    if (fields.lastTlsPeerIp !== undefined) {
      $set.lastTlsPeerIp = fields.lastTlsPeerIp;
    }

    await this.subModel.updateOne({ _id: new Types.ObjectId(id) }, { $set }).exec();
  }

  private isDup(e: unknown): boolean {
    return Boolean(e && typeof e === 'object' && 'code' in e && (e as { code?: number }).code === 11000);
  }
}
