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
var DiscoveryRunnerService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiscoveryRunnerService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const domain_schema_1 = require("../domains/schemas/domain.schema");
const subdomains_service_1 = require("../subdomains/subdomains.service");
const discovery_service_1 = require("./discovery.service");
let DiscoveryRunnerService = DiscoveryRunnerService_1 = class DiscoveryRunnerService {
    domainModel;
    discovery;
    subdomains;
    log = new common_1.Logger(DiscoveryRunnerService_1.name);
    constructor(domainModel, discovery, subdomains) {
        this.domainModel = domainModel;
        this.discovery = discovery;
        this.subdomains = subdomains;
    }
    async runForDomainId(domainId) {
        if (!mongoose_2.Types.ObjectId.isValid(domainId)) {
            this.log.warn(`Invalid domain id ${domainId}`);
            return;
        }
        const domain = await this.domainModel.findById(domainId).exec();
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
exports.DiscoveryRunnerService = DiscoveryRunnerService;
exports.DiscoveryRunnerService = DiscoveryRunnerService = DiscoveryRunnerService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(domain_schema_1.Domain.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        discovery_service_1.DiscoveryService,
        subdomains_service_1.SubdomainsService])
], DiscoveryRunnerService);
//# sourceMappingURL=discovery-runner.service.js.map