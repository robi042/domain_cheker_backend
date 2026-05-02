"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var DomainsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DomainsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const bullmq_1 = require("@nestjs/bullmq");
const config_1 = require("@nestjs/config");
const bullmq_2 = require("bullmq");
const mongoose_2 = require("mongoose");
const queues_1 = require("../../common/constants/queues");
const discovery_runner_service_1 = require("../discovery/discovery-runner.service");
const domain_schema_1 = require("./schemas/domain.schema");
let DomainsService = DomainsService_1 = class DomainsService {
    domainModel;
    discoveryQueue;
    intelQueue;
    config;
    discoveryRunner;
    log = new common_1.Logger(DomainsService_1.name);
    constructor(domainModel, discoveryQueue, intelQueue, config, discoveryRunner) {
        this.domainModel = domainModel;
        this.discoveryQueue = discoveryQueue;
        this.intelQueue = intelQueue;
        this.config = config;
        this.discoveryRunner = discoveryRunner;
    }
    discoveryRunsInline() {
        const v = this.config.get('DISCOVERY_RUN_SYNC')?.trim().toLowerCase();
        return v === '1' || v === 'true' || v === 'yes';
    }
    normalize(name) {
        return name
            .trim()
            .toLowerCase()
            .replace(/^https?:\/\//, '')
            .split('/')[0]
            .replace(/^www\./, '');
    }
    async create(userId, dto) {
        const name = this.normalize(dto.name);
        try {
            const doc = new this.domainModel({
                userId: new mongoose_2.Types.ObjectId(userId),
                name,
            });
            const saved = await doc.save();
            if (this.discoveryRunsInline()) {
                await this.discoveryRunner.runForDomainId(saved._id.toString());
                this.log.log(`Discovery ran inline for new domain ${saved.name}`);
            }
            else {
                const jobId = `discovery-${saved._id}-${Date.now()}`;
                await this.discoveryQueue.add('discover', { domainId: saved._id.toString() }, { jobId });
                this.log.log(`Queued discovery job ${jobId} for new domain ${saved.name}`);
            }
            await this.enqueueIntelligence(saved._id.toString());
            return saved;
        }
        catch (e) {
            if (this.isDup(e)) {
                throw new common_1.ConflictException('Domain already exists');
            }
            throw e;
        }
    }
    async list(userId) {
        return this.domainModel
            .find({ userId: new mongoose_2.Types.ObjectId(userId) })
            .sort({ name: 1 })
            .exec();
    }
    async findForUser(id, userId) {
        const domain = await this.domainModel.findById(id).exec();
        if (!domain || domain.userId.toString() !== userId) {
            throw new common_1.NotFoundException('Domain not found');
        }
        return domain;
    }
    async findById(id) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            return null;
        }
        return this.domainModel.findById(id).exec();
    }
    async triggerDiscovery(domainId, userId) {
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
    async enqueueIntelligence(domainId) {
        await this.intelQueue.add('collect', { domainId }, { jobId: `intel-${domainId}-${Date.now()}` });
    }
    async saveIntelligence(domainId, intelligence) {
        if (!mongoose_2.Types.ObjectId.isValid(domainId))
            return;
        await this.domainModel.findByIdAndUpdate(domainId, { intelligence }).exec();
    }
    async triggerIntelligenceRefresh(domainId, userId) {
        await this.findForUser(domainId, userId);
        await this.enqueueIntelligence(domainId);
        return { ok: true };
    }
    async getIntelligencePayload(domainId, userId) {
        const d = await this.findForUser(domainId, userId);
        return {
            id: d._id.toString(),
            name: d.name,
            intelligence: d.intelligence ?? null,
        };
    }
    isDup(e) {
        return Boolean(e && typeof e === 'object' && 'code' in e && e.code === 11000);
    }
};
exports.DomainsService = DomainsService;
exports.DomainsService = DomainsService = DomainsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(domain_schema_1.Domain.name)),
    __param(1, (0, bullmq_1.InjectQueue)(queues_1.DISCOVERY_QUEUE)),
    __param(2, (0, bullmq_1.InjectQueue)(queues_1.DOMAIN_INTEL_QUEUE)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        bullmq_2.Queue,
        bullmq_2.Queue,
        config_1.ConfigService,
        discovery_runner_service_1.DiscoveryRunnerService])
], DomainsService);
//# sourceMappingURL=domains.service.js.map