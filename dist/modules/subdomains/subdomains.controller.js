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
exports.SubdomainsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const attack_surface_service_1 = require("./attack-surface.service");
const subdomains_service_1 = require("./subdomains.service");
const create_subdomain_dto_1 = require("./dto/create-subdomain.dto");
const update_subdomain_dto_1 = require("./dto/update-subdomain.dto");
let SubdomainsController = class SubdomainsController {
    subdomains;
    attackSurface;
    constructor(subdomains, attackSurface) {
        this.subdomains = subdomains;
        this.attackSurface = attackSurface;
    }
    attackSurfaceGraph(user, domainId) {
        if (!domainId?.trim()) {
            throw new common_1.BadRequestException('domainId is required');
        }
        return this.attackSurface.buildGraph(domainId.trim(), user.sub);
    }
    listChanges(user, domainId, limit) {
        if (!domainId?.trim()) {
            throw new common_1.BadRequestException('domainId is required');
        }
        const lim = limit ? parseInt(limit, 10) : 40;
        return this.subdomains.listChangeLogsForDomain(domainId, user.sub, lim);
    }
    list(user, domainId) {
        return this.subdomains.listForUser(domainId, user.sub);
    }
    create(user, dto) {
        return this.subdomains.create(dto, user.sub);
    }
    update(user, id, dto) {
        return this.subdomains.update(id, dto, user.sub);
    }
    async remove(user, id) {
        await this.subdomains.remove(id, user.sub);
        return { ok: true };
    }
};
exports.SubdomainsController = SubdomainsController;
__decorate([
    (0, common_1.Get)('attack-surface'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('domainId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], SubdomainsController.prototype, "attackSurfaceGraph", null);
__decorate([
    (0, common_1.Get)('changes'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('domainId')),
    __param(2, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", void 0)
], SubdomainsController.prototype, "listChanges", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('domainId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], SubdomainsController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_subdomain_dto_1.CreateSubdomainDto]),
    __metadata("design:returntype", void 0)
], SubdomainsController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, update_subdomain_dto_1.UpdateSubdomainDto]),
    __metadata("design:returntype", void 0)
], SubdomainsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], SubdomainsController.prototype, "remove", null);
exports.SubdomainsController = SubdomainsController = __decorate([
    (0, common_1.Controller)('subdomains'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [subdomains_service_1.SubdomainsService,
        attack_surface_service_1.AttackSurfaceService])
], SubdomainsController);
//# sourceMappingURL=subdomains.controller.js.map