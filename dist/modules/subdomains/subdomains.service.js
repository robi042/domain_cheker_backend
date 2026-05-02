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
exports.SubdomainsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const domain_schema_1 = require("../domains/schemas/domain.schema");
const subdomain_schema_1 = require("./schemas/subdomain.schema");
const subdomain_change_log_schema_1 = require("./schemas/subdomain-change-log.schema");
let SubdomainsService = class SubdomainsService {
    subModel;
    domainModel;
    changeLogModel;
    constructor(subModel, domainModel, changeLogModel) {
        this.subModel = subModel;
        this.domainModel = domainModel;
        this.changeLogModel = changeLogModel;
    }
    normalizeName(name) {
        return name.trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0];
    }
    async listForUser(domainId, userId) {
        const domain = await this.domainModel.findById(domainId).exec();
        if (!domain || domain.userId.toString() !== userId) {
            throw new common_1.NotFoundException('Domain not found');
        }
        return this.subModel.find({ domainId: new mongoose_2.Types.ObjectId(domainId) }).sort({ name: 1 }).exec();
    }
    async create(dto, userId) {
        const domain = await this.domainModel.findById(dto.domainId).exec();
        if (!domain || domain.userId.toString() !== userId) {
            throw new common_1.NotFoundException('Domain not found');
        }
        const name = this.normalizeName(dto.name);
        try {
            const doc = new this.subModel({
                domainId: new mongoose_2.Types.ObjectId(dto.domainId),
                name,
                status: 'active',
                source: 'manual',
            });
            return await doc.save();
        }
        catch (e) {
            if (this.isDup(e)) {
                throw new common_1.ConflictException('Subdomain already exists for this domain');
            }
            throw e;
        }
    }
    async update(id, dto, userId) {
        const sub = await this.subModel.findById(id).exec();
        if (!sub) {
            throw new common_1.NotFoundException('Subdomain not found');
        }
        await this.assertDomainOwnedByUser(sub.domainId.toString(), userId);
        if (dto.name) {
            sub.name = this.normalizeName(dto.name);
        }
        try {
            return await sub.save();
        }
        catch (e) {
            if (this.isDup(e)) {
                throw new common_1.ConflictException('Subdomain name conflict');
            }
            throw e;
        }
    }
    async remove(id, userId) {
        const sub = await this.subModel.findById(id).exec();
        if (!sub) {
            throw new common_1.NotFoundException('Subdomain not found');
        }
        await this.assertDomainOwnedByUser(sub.domainId.toString(), userId);
        await this.subModel.deleteOne({ _id: sub._id }).exec();
    }
    async findById(id) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            return null;
        }
        return this.subModel.findById(id).exec();
    }
    async assertSubdomainOwnedByUser(subdomainId, userId) {
        const sub = await this.findById(subdomainId);
        if (!sub) {
            throw new common_1.NotFoundException('Subdomain not found');
        }
        await this.assertDomainOwnedByUser(sub.domainId.toString(), userId);
    }
    async assertDomainOwnedByUser(domainId, userId) {
        const domain = await this.domainModel.findById(domainId).exec();
        if (!domain || domain.userId.toString() !== userId) {
            throw new common_1.ForbiddenException('Access denied');
        }
        return domain;
    }
    async listSubdomainIdsForDomain(domainId, userId) {
        await this.assertDomainOwnedByUser(domainId, userId);
        const rows = await this.subModel
            .find({ domainId: new mongoose_2.Types.ObjectId(domainId) })
            .select('_id')
            .lean()
            .exec();
        return rows.map((r) => String(r._id));
    }
    async syncDiscoveryFromCrtSh(domainId, rawNames) {
        const domain = await this.domainModel.findById(domainId).exec();
        if (!domain) {
            throw new common_1.NotFoundException('Domain not found');
        }
        const curr = [...new Set(rawNames.map((n) => n.trim().toLowerCase()))].sort((a, b) => a.localeCompare(b));
        const currSet = new Set(curr);
        const prevList = domain.lastCrtShSnapshot ?? [];
        const prev = new Set(prevList.map((n) => n.toLowerCase()));
        const addedHosts = curr.filter((n) => !prev.has(n));
        const removedHosts = [...prev].filter((n) => !currSet.has(n));
        const shouldLogDelta = prevList.length > 0;
        const now = new Date();
        const existingRows = await this.subModel.find({ domainId }).exec();
        const byName = new Map(existingRows.map((r) => [r.name, r]));
        let insertedRows = 0;
        for (const name of curr) {
            const row = byName.get(name);
            if (!row) {
                try {
                    await this.subModel.create({
                        domainId,
                        name,
                        status: 'active',
                        source: 'discovery',
                        lastSeenInDiscoveryAt: now,
                    });
                    insertedRows += 1;
                }
                catch {
                }
                continue;
            }
            const $set = {
                lastSeenInDiscoveryAt: now,
                absentFromDiscoverySince: null,
            };
            const src = row.source ?? 'discovery';
            if (src !== 'manual') {
                $set.source = 'discovery';
            }
            await this.subModel.updateOne({ _id: row._id }, { $set }).exec();
        }
        if (removedHosts.length > 0) {
            await this.subModel.updateMany({
                domainId,
                name: { $in: removedHosts },
                $or: [{ source: 'discovery' }, { source: { $exists: false } }],
                absentFromDiscoverySince: { $exists: false },
            }, { $set: { absentFromDiscoverySince: now } }).exec();
        }
        if (shouldLogDelta && (addedHosts.length > 0 || removedHosts.length > 0)) {
            await this.changeLogModel.create({
                domainId,
                addedHosts,
                removedHosts,
                source: 'crt_sh',
            });
        }
        await this.domainModel
            .updateOne({ _id: domainId }, { $set: { lastCrtShSnapshot: curr } })
            .exec();
        return { insertedRows, addedHosts, removedHosts };
    }
    async listChangeLogsForDomain(domainId, userId, limit = 40) {
        if (!mongoose_2.Types.ObjectId.isValid(domainId)) {
            throw new common_1.BadRequestException('Invalid domainId');
        }
        await this.assertDomainOwnedByUser(domainId, userId);
        const lim = Number.isFinite(limit) ? Math.min(Math.max(limit, 1), 100) : 40;
        return this.changeLogModel
            .find({ domainId: new mongoose_2.Types.ObjectId(domainId) })
            .sort({ createdAt: -1 })
            .limit(lim)
            .select('domainId addedHosts removedHosts source createdAt')
            .lean()
            .exec();
    }
    async findAllIds() {
        const rows = await this.subModel.find().select('_id').lean().exec();
        return rows.map((r) => String(r._id));
    }
    async dashboardStats(userId) {
        const domains = await this.domainModel
            .find({ userId: new mongoose_2.Types.ObjectId(userId) })
            .exec();
        const domainIds = domains.map((d) => d._id);
        const subs = await this.subModel.find({ domainId: { $in: domainIds } }).exec();
        const now = new Date();
        const in7 = new Date(now.getTime() + 7 * 86_400_000);
        let expiringSoon = 0;
        let expired = 0;
        let due8to30Days = 0;
        let beyond30Days = 0;
        let noExpiryData = 0;
        for (const s of subs) {
            const exp = s.sslExpireAt;
            if (!exp) {
                noExpiryData += 1;
                continue;
            }
            if (s.status === 'expired' || exp <= now) {
                expired += 1;
                continue;
            }
            if (exp <= in7) {
                expiringSoon += 1;
                continue;
            }
            const in30 = new Date(now.getTime() + 30 * 86_400_000);
            if (exp <= in30) {
                due8to30Days += 1;
            }
            else {
                beyond30Days += 1;
            }
        }
        return {
            totalDomains: domains.length,
            totalSubdomains: subs.length,
            expiringSoon,
            expired,
            expiryTimeline: {
                expired,
                due0to7Days: expiringSoon,
                due8to30Days,
                beyond30Days,
                noExpiryData,
            },
        };
    }
    async updateSslFields(id, fields) {
        const $set = {
            lastCheckedAt: fields.lastCheckedAt,
            status: fields.status,
        };
        if (fields.sslExpireAt !== undefined) {
            $set.sslExpireAt = fields.sslExpireAt;
        }
        if (fields.sslIssuedAt !== undefined) {
            $set.sslIssuedAt = fields.sslIssuedAt;
        }
        if (fields.sslIssuer !== undefined) {
            $set.sslIssuer = fields.sslIssuer;
        }
        if (fields.sslHealthScore !== undefined) {
            $set.sslHealthScore = fields.sslHealthScore;
        }
        if (fields.sslHealthStatus !== undefined) {
            $set.sslHealthStatus = fields.sslHealthStatus;
        }
        if (fields.sslHealthBreakdown !== undefined) {
            $set.sslHealthBreakdown = fields.sslHealthBreakdown;
        }
        if (fields.lastTlsPeerIp !== undefined) {
            $set.lastTlsPeerIp = fields.lastTlsPeerIp;
        }
        await this.subModel.updateOne({ _id: new mongoose_2.Types.ObjectId(id) }, { $set }).exec();
    }
    isDup(e) {
        return Boolean(e && typeof e === 'object' && 'code' in e && e.code === 11000);
    }
};
exports.SubdomainsService = SubdomainsService;
exports.SubdomainsService = SubdomainsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(subdomain_schema_1.Subdomain.name)),
    __param(1, (0, mongoose_1.InjectModel)(domain_schema_1.Domain.name)),
    __param(2, (0, mongoose_1.InjectModel)(subdomain_change_log_schema_1.SubdomainChangeLog.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], SubdomainsService);
//# sourceMappingURL=subdomains.service.js.map