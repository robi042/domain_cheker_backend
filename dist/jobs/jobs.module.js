"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JobsModule = void 0;
const common_1 = require("@nestjs/common");
const queues_module_1 = require("../queues/queues.module");
const discovery_module_1 = require("../modules/discovery/discovery.module");
const domains_module_1 = require("../modules/domains/domains.module");
const notifications_module_1 = require("../modules/notifications/notifications.module");
const ssl_module_1 = require("../modules/ssl/ssl.module");
const subdomains_module_1 = require("../modules/subdomains/subdomains.module");
const domain_intelligence_processor_1 = require("./domain-intelligence.processor");
const discovery_processor_1 = require("./discovery.processor");
const notification_processor_1 = require("./notification.processor");
const ssl_check_processor_1 = require("./ssl-check.processor");
const ssl_cron_service_1 = require("./ssl-cron.service");
let JobsModule = class JobsModule {
};
exports.JobsModule = JobsModule;
exports.JobsModule = JobsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            queues_module_1.QueuesModule,
            domains_module_1.DomainsModule,
            discovery_module_1.DiscoveryModule,
            subdomains_module_1.SubdomainsModule,
            ssl_module_1.SslModule,
            notifications_module_1.NotificationsModule,
        ],
        providers: [
            ssl_check_processor_1.SslCheckProcessor,
            discovery_processor_1.DiscoveryProcessor,
            domain_intelligence_processor_1.DomainIntelligenceProcessor,
            notification_processor_1.NotificationProcessor,
            ssl_cron_service_1.SslCronService,
        ],
    })
], JobsModule);
//# sourceMappingURL=jobs.module.js.map