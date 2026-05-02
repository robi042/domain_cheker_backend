"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DomainsModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const discovery_module_1 = require("../discovery/discovery.module");
const domain_schema_1 = require("./schemas/domain.schema");
const domains_controller_1 = require("./domains.controller");
const domains_service_1 = require("./domains.service");
const domain_intelligence_service_1 = require("./domain-intelligence.service");
let DomainsModule = class DomainsModule {
};
exports.DomainsModule = DomainsModule;
exports.DomainsModule = DomainsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([{ name: domain_schema_1.Domain.name, schema: domain_schema_1.DomainSchema }]),
            discovery_module_1.DiscoveryModule,
        ],
        controllers: [domains_controller_1.DomainsController],
        providers: [domains_service_1.DomainsService, domain_intelligence_service_1.DomainIntelligenceService],
        exports: [domains_service_1.DomainsService, domain_intelligence_service_1.DomainIntelligenceService],
    })
], DomainsModule);
//# sourceMappingURL=domains.module.js.map