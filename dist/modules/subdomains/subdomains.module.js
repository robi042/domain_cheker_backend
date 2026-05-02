"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubdomainsModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const domain_schema_1 = require("../domains/schemas/domain.schema");
const subdomain_schema_1 = require("./schemas/subdomain.schema");
const subdomain_change_log_schema_1 = require("./schemas/subdomain-change-log.schema");
const attack_surface_service_1 = require("./attack-surface.service");
const subdomains_controller_1 = require("./subdomains.controller");
const subdomains_service_1 = require("./subdomains.service");
let SubdomainsModule = class SubdomainsModule {
};
exports.SubdomainsModule = SubdomainsModule;
exports.SubdomainsModule = SubdomainsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: subdomain_schema_1.Subdomain.name, schema: subdomain_schema_1.SubdomainSchema },
                { name: domain_schema_1.Domain.name, schema: domain_schema_1.DomainSchema },
                { name: subdomain_change_log_schema_1.SubdomainChangeLog.name, schema: subdomain_change_log_schema_1.SubdomainChangeLogSchema },
            ]),
        ],
        controllers: [subdomains_controller_1.SubdomainsController],
        providers: [subdomains_service_1.SubdomainsService, attack_surface_service_1.AttackSurfaceService],
        exports: [subdomains_service_1.SubdomainsService, attack_surface_service_1.AttackSurfaceService],
    })
], SubdomainsModule);
//# sourceMappingURL=subdomains.module.js.map