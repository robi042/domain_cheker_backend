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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SslController = void 0;
const common_1 = require("@nestjs/common");
const bullmq_1 = require("@nestjs/bullmq");
const bullmq_2 = require("bullmq");
const queues_1 = require("../../common/constants/queues");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const subdomains_service_1 = require("../subdomains/subdomains.service");
let SslController = class SslController {
    sslQueue;
    subdomains;
    constructor(sslQueue, subdomains) {
        this.sslQueue = sslQueue;
        this.subdomains = subdomains;
    }
    async queueCheckAllForDomain(user, domainId) {
        const ids = await this.subdomains.listSubdomainIdsForDomain(domainId, user.sub);
        const batchId = Date.now();
        for (let i = 0; i < ids.length; i++) {
            await this.sslQueue.add('check', { subdomainId: ids[i] }, { jobId: `ssl-${ids[i]}-${batchId}-${i}` });
        }
        return {
            ok: true,
            message: `Queued ${ids.length} SSL check job(s)`,
            domainId,
            queued: ids.length,
        };
    }
    async queueCheck(user, subdomainId) {
        await this.subdomains.assertSubdomainOwnedByUser(subdomainId, user.sub);
        await this.sslQueue.add('check', { subdomainId }, { jobId: `ssl-${subdomainId}-${Date.now()}` });
        return {
            ok: true,
            message: 'SSL check queued',
            subdomainId,
        };
    }
};
exports.SslController = SslController;
__decorate([
    (0, common_1.Post)('check/domain/:domainId'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('domainId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], SslController.prototype, "queueCheckAllForDomain", null);
__decorate([
    (0, common_1.Post)('check/:subdomainId'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('subdomainId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], SslController.prototype, "queueCheck", null);
exports.SslController = SslController = __decorate([
    (0, common_1.Controller)('ssl'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, bullmq_1.InjectQueue)(queues_1.SSL_CHECK_QUEUE)),
    __metadata("design:paramtypes", [bullmq_2.Queue,
        subdomains_service_1.SubdomainsService])
], SslController);
//# sourceMappingURL=ssl.controller.js.map