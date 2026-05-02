import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { InjectQueue } from '@nestjs/bullmq';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import { Model, Types } from 'mongoose';
import { DISCOVERY_QUEUE, DOMAIN_INTEL_QUEUE } from '../../common/constants/queues';
import { DiscoveryRunnerService } from '../discovery/discovery-runner.service';
import { Domain, DomainDocument } from './schemas/domain.schema';
import { CreateDomainDto } from './dto/create-domain.dto';

@Injectable()
export class DomainsService {
  private readonly log = new Logger(DomainsService.name);

  constructor(
    @InjectModel(Domain.name) private readonly domainModel: Model<DomainDocument>,
    @InjectQueue(DISCOVERY_QUEUE) private readonly discoveryQueue: Queue,
    @InjectQueue(DOMAIN_INTEL_QUEUE) private readonly intelQueue: Queue,
    private readonly config: ConfigService,
    private readonly discoveryRunner: DiscoveryRunnerService,
  ) {}

  private discoveryRunsInline(): boolean {
    const v = this.config.get<string>('DISCOVERY_RUN_SYNC')?.trim().toLowerCase();
    return v === '1' || v === 'true' || v === 'yes';
  }

  private normalize(name: string): string {
    return name
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .split('/')[0]
      .replace(/^www\./, '');
  }

  async create(userId: string, dto: CreateDomainDto): Promise<DomainDocument> {
    const name = this.normalize(dto.name);
    try {
      const doc = new this.domainModel({
        userId: new Types.ObjectId(userId),
        name,
      });
      const saved = await doc.save();
      if (this.discoveryRunsInline()) {
        await this.discoveryRunner.runForDomainId(saved._id.toString());
        this.log.log(`Discovery ran inline for new domain ${saved.name}`);
      } else {
        const jobId = `discovery-${saved._id}-${Date.now()}`;
        await this.discoveryQueue.add('discover', { domainId: saved._id.toString() }, { jobId });
        this.log.log(`Queued discovery job ${jobId} for new domain ${saved.name}`);
      }
      await this.enqueueIntelligence(saved._id.toString());
      return saved;
    } catch (e: unknown) {
      if (this.isDup(e)) {
        throw new ConflictException('Domain already exists');
      }
      throw e;
    }
  }

  async list(userId: string): Promise<DomainDocument[]> {
    return this.domainModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ name: 1 })
      .exec();
  }

  async findForUser(id: string, userId: string): Promise<DomainDocument> {
    const domain = await this.domainModel.findById(id).exec();
    if (!domain || domain.userId.toString() !== userId) {
      throw new NotFoundException('Domain not found');
    }
    return domain;
  }

  /** Used by background workers (no user scope). */
  async findById(id: string): Promise<DomainDocument | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    return this.domainModel.findById(id).exec();
  }

  async triggerDiscovery(domainId: string, userId: string): Promise<{ ok: boolean }> {
    await this.findForUser(domainId, userId);
    if (this.discoveryRunsInline()) {
      await this.discoveryRunner.runForDomainId(domainId);
      this.log.log(`Discovery ran inline for domain ${domainId}`);
      return { ok: true };
    }

    const jobId = `discovery-${domainId}-${Date.now()}`;
    await this.discoveryQueue.add('discover', { domainId }, { jobId });
    this.log.log(`Queued discovery job ${jobId} for domain ${domainId}`);
    return { ok: true };
  }

  async enqueueIntelligence(domainId: string): Promise<void> {
    await this.intelQueue.add(
      'collect',
      { domainId },
      { jobId: `intel-${domainId}-${Date.now()}` },
    );
  }

  async saveIntelligence(domainId: string, intelligence: Record<string, unknown>): Promise<void> {
    if (!Types.ObjectId.isValid(domainId)) return;
    await this.domainModel.findByIdAndUpdate(domainId, { intelligence }).exec();
  }

  async triggerIntelligenceRefresh(domainId: string, userId: string): Promise<{ ok: boolean }> {
    await this.findForUser(domainId, userId);
    await this.enqueueIntelligence(domainId);
    return { ok: true };
  }

  async getIntelligencePayload(domainId: string, userId: string) {
    const d = await this.findForUser(domainId, userId);
    return {
      id: d._id.toString(),
      name: d.name,
      intelligence: d.intelligence ?? null,
    };
  }

  private isDup(e: unknown): boolean {
    return Boolean(e && typeof e === 'object' && 'code' in e && (e as { code?: number }).code === 11000);
  }
}
