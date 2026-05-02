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
var DomainIntelligenceProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DomainIntelligenceProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const queues_1 = require("../common/constants/queues");
const domain_intelligence_service_1 = require("../modules/domains/domain-intelligence.service");
const domains_service_1 = require("../modules/domains/domains.service");
let DomainIntelligenceProcessor = DomainIntelligenceProcessor_1 = class DomainIntelligenceProcessor extends bullmq_1.WorkerHost {
    domains;
    intelligence;
    log = new common_1.Logger(DomainIntelligenceProcessor_1.name);
    constructor(domains, intelligence) {
        super();
        this.domains = domains;
        this.intelligence = intelligence;
    }
    async process(job) {
        const { domainId } = job.data;
        const domain = await this.domains.findById(domainId);
        if (!domain) {
            this.log.warn(`Domain ${domainId} not found`);
            return;
        }
        try {
            const snapshot = await this.intelligence.collect(domain.name);
            await this.domains.saveIntelligence(domainId, snapshot);
            this.log.log(`Intelligence saved for ${domain.name}`);
        }
        catch (e) {
            this.log.error(`Intelligence failed for ${domain.name}: ${e instanceof Error ? e.message : e}`);
            throw e;
        }
    }
};
exports.DomainIntelligenceProcessor = DomainIntelligenceProcessor;
exports.DomainIntelligenceProcessor = DomainIntelligenceProcessor = DomainIntelligenceProcessor_1 = __decorate([
    (0, bullmq_1.Processor)(queues_1.DOMAIN_INTEL_QUEUE),
    __metadata("design:paramtypes", [domains_service_1.DomainsService,
        domain_intelligence_service_1.DomainIntelligenceService])
], DomainIntelligenceProcessor);
//# sourceMappingURL=domain-intelligence.processor.js.map