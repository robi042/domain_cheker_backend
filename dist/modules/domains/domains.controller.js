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
var DomainsController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DomainsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const domains_service_1 = require("./domains.service");
const create_domain_dto_1 = require("./dto/create-domain.dto");
let DomainsController = DomainsController_1 = class DomainsController {
    domains;
    log = new common_1.Logger(DomainsController_1.name);
    constructor(domains) {
        this.domains = domains;
    }
    async create(user, dto) {
        const domain = await this.domains.create(user.sub, dto);
        return {
            id: domain._id.toString(),
            name: domain.name,
            createdAt: domain.createdAt,
            discovery: 'Discovery has been queued. Subdomain lists from Certificate Transparency are best-effort and may be incomplete.',
        };
    }
    list(user) {
        return this.domains.list(user.sub);
    }
    getIntelligence(user, id) {
        return this.domains.getIntelligencePayload(id, user.sub);
    }
    refreshIntelligence(user, id) {
        return this.domains.triggerIntelligenceRefresh(id, user.sub);
    }
    triggerScan(user, id) {
        this.log.log(`POST /domains/:id/scan domainId=${id} user=${user.sub}`);
        return this.domains.triggerDiscovery(id, user.sub);
    }
};
exports.DomainsController = DomainsController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_domain_dto_1.CreateDomainDto]),
    __metadata("design:returntype", Promise)
], DomainsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], DomainsController.prototype, "list", null);
__decorate([
    (0, common_1.Get)(':id/intelligence'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], DomainsController.prototype, "getIntelligence", null);
__decorate([
    (0, common_1.Post)(':id/intelligence/refresh'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], DomainsController.prototype, "refreshIntelligence", null);
__decorate([
    (0, common_1.Post)(':id/scan'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], DomainsController.prototype, "triggerScan", null);
exports.DomainsController = DomainsController = DomainsController_1 = __decorate([
    (0, common_1.Controller)('domains'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [domains_service_1.DomainsService])
], DomainsController);
//# sourceMappingURL=domains.controller.js.map