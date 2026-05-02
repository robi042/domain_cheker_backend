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
var DiscoveryProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiscoveryProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const queues_1 = require("../common/constants/queues");
const discovery_service_1 = require("../modules/discovery/discovery.service");
const domains_service_1 = require("../modules/domains/domains.service");
const subdomains_service_1 = require("../modules/subdomains/subdomains.service");
let DiscoveryProcessor = DiscoveryProcessor_1 = class DiscoveryProcessor extends bullmq_1.WorkerHost {
    domains;
    discovery;
    subdomains;
    log = new common_1.Logger(DiscoveryProcessor_1.name);
    constructor(domains, discovery, subdomains) {
        super();
        this.domains = domains;
        this.discovery = discovery;
        this.subdomains = subdomains;
    }
    async process(job) {
        const { domainId } = job.data;
        const domain = await this.domains.findById(domainId);
        if (!domain) {
            this.log.warn(`Domain ${domainId} not found`);
            return;
        }
        const names = await this.discovery.fetchSubdomainsFromCrtSh(domain.name);
        const { insertedRows, addedHosts, removedHosts } = await this.subdomains.syncDiscoveryFromCrtSh(domain._id, names);
        this.log.log(`Discovery for ${domain.name}: ${names.length} CT names, ${insertedRows} new rows, ` +
            `Δ +${addedHosts.length} / −${removedHosts.length}`);
    }
};
exports.DiscoveryProcessor = DiscoveryProcessor;
exports.DiscoveryProcessor = DiscoveryProcessor = DiscoveryProcessor_1 = __decorate([
    (0, bullmq_1.Processor)(queues_1.DISCOVERY_QUEUE),
    __metadata("design:paramtypes", [domains_service_1.DomainsService,
        discovery_service_1.DiscoveryService,
        subdomains_service_1.SubdomainsService])
], DiscoveryProcessor);
//# sourceMappingURL=discovery.processor.js.map