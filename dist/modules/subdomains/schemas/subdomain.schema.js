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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubdomainSchema = exports.Subdomain = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let Subdomain = class Subdomain {
    domainId;
    name;
    source;
    lastSeenInDiscoveryAt;
    absentFromDiscoverySince;
    sslExpireAt;
    sslIssuedAt;
    sslIssuer;
    lastCheckedAt;
    status;
    sslHealthScore;
    sslHealthStatus;
    sslHealthBreakdown;
    lastTlsPeerIp;
};
exports.Subdomain = Subdomain;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Domain', required: true, index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Subdomain.prototype, "domainId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, lowercase: true, trim: true }),
    __metadata("design:type", String)
], Subdomain.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: ['discovery', 'manual'], default: 'discovery' }),
    __metadata("design:type", String)
], Subdomain.prototype, "source", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date }),
    __metadata("design:type", Date)
], Subdomain.prototype, "lastSeenInDiscoveryAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date }),
    __metadata("design:type", Date)
], Subdomain.prototype, "absentFromDiscoverySince", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date }),
    __metadata("design:type", Date)
], Subdomain.prototype, "sslExpireAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date }),
    __metadata("design:type", Date)
], Subdomain.prototype, "sslIssuedAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String }),
    __metadata("design:type", String)
], Subdomain.prototype, "sslIssuer", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date }),
    __metadata("design:type", Date)
], Subdomain.prototype, "lastCheckedAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: ['active', 'expired'], default: 'active' }),
    __metadata("design:type", String)
], Subdomain.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, min: 0, max: 100 }),
    __metadata("design:type", Number)
], Subdomain.prototype, "sslHealthScore", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String }),
    __metadata("design:type", String)
], Subdomain.prototype, "sslHealthStatus", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.Mixed }),
    __metadata("design:type", Object)
], Subdomain.prototype, "sslHealthBreakdown", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String }),
    __metadata("design:type", String)
], Subdomain.prototype, "lastTlsPeerIp", void 0);
exports.Subdomain = Subdomain = __decorate([
    (0, mongoose_1.Schema)({ timestamps: { createdAt: true, updatedAt: false } })
], Subdomain);
exports.SubdomainSchema = mongoose_1.SchemaFactory.createForClass(Subdomain);
exports.SubdomainSchema.index({ domainId: 1, name: 1 }, { unique: true });
//# sourceMappingURL=subdomain.schema.js.map