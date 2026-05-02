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
var SslCronService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SslCronService = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const bullmq_2 = require("bullmq");
const queues_1 = require("../common/constants/queues");
const subdomains_service_1 = require("../modules/subdomains/subdomains.service");
let SslCronService = SslCronService_1 = class SslCronService {
    sslQueue;
    subdomains;
    log = new common_1.Logger(SslCronService_1.name);
    constructor(sslQueue, subdomains) {
        this.sslQueue = sslQueue;
        this.subdomains = subdomains;
    }
    async scheduleSslChecks() {
        const ids = await this.subdomains.findAllIds();
        const day = new Date().toISOString().slice(0, 10);
        for (const id of ids) {
            await this.sslQueue.add('check', { subdomainId: id }, {
                jobId: `daily-ssl-${id}-${day}`,
                removeOnComplete: 1000,
                attempts: 3,
                backoff: { type: 'exponential', delay: 5000 },
            });
        }
        this.log.log(`Queued ${ids.length} SSL check jobs for ${day}`);
    }
};
exports.SslCronService = SslCronService;
__decorate([
    (0, schedule_1.Cron)(process.env.SSL_CRON_EXPRESSION || '0 0 * * *'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SslCronService.prototype, "scheduleSslChecks", null);
exports.SslCronService = SslCronService = SslCronService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, bullmq_1.InjectQueue)(queues_1.SSL_CHECK_QUEUE)),
    __metadata("design:paramtypes", [bullmq_2.Queue,
        subdomains_service_1.SubdomainsService])
], SslCronService);
//# sourceMappingURL=ssl-cron.service.js.map