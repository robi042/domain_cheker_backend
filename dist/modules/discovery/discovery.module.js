"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiscoveryModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const domain_schema_1 = require("../domains/schemas/domain.schema");
const subdomains_module_1 = require("../subdomains/subdomains.module");
const discovery_runner_service_1 = require("./discovery-runner.service");
const discovery_service_1 = require("./discovery.service");
let DiscoveryModule = class DiscoveryModule {
};
exports.DiscoveryModule = DiscoveryModule;
exports.DiscoveryModule = DiscoveryModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([{ name: domain_schema_1.Domain.name, schema: domain_schema_1.DomainSchema }]),
            subdomains_module_1.SubdomainsModule,
        ],
        providers: [discovery_service_1.DiscoveryService, discovery_runner_service_1.DiscoveryRunnerService],
        exports: [discovery_service_1.DiscoveryService, discovery_runner_service_1.DiscoveryRunnerService],
    })
], DiscoveryModule);
//# sourceMappingURL=discovery.module.js.map