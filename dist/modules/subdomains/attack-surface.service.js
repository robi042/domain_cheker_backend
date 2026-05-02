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
exports.AttackSurfaceService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const domain_schema_1 = require("../domains/schemas/domain.schema");
const subdomain_schema_1 = require("./schemas/subdomain.schema");
function slugIp(ip) {
    return ip.replace(/[^a-zA-Z0-9.:_-]/g, '_');
}
let AttackSurfaceService = class AttackSurfaceService {
    domainModel;
    subModel;
    constructor(domainModel, subModel) {
        this.domainModel = domainModel;
        this.subModel = subModel;
    }
    async buildGraph(domainId, userId) {
        if (!mongoose_2.Types.ObjectId.isValid(domainId)) {
            throw new common_1.NotFoundException('Domain not found');
        }
        const domain = await this.domainModel.findById(domainId).exec();
        if (!domain || domain.userId.toString() !== userId) {
            throw new common_1.NotFoundException('Domain not found');
        }
        const nodes = [];
        const edges = [];
        const seenNodeIds = new Set();
        const pushNode = (n) => {
            if (seenNodeIds.has(n.id))
                return;
            seenNodeIds.add(n.id);
            nodes.push(n);
        };
        const domNodeId = `d:${domain._id}`;
        pushNode({
            id: domNodeId,
            kind: 'domain',
            label: domain.name,
            subtitle: 'Monitored root',
        });
        const intel = domain.intelligence;
        const dnsBlock = intel?.dns;
        const apexAs = Array.isArray(dnsBlock?.a) ? dnsBlock.a.filter(Boolean) : [];
        for (const rawIp of apexAs) {
            const ip = String(rawIp).trim();
            if (!ip)
                continue;
            const ipId = `ip:${slugIp(ip)}`;
            pushNode({
                id: ipId,
                kind: 'ip',
                label: ip,
                subtitle: 'Apex · public DNS (profiling)',
            });
            edges.push({ source: domNodeId, target: ipId });
        }
        const subs = await this.subModel
            .find({ domainId: new mongoose_2.Types.ObjectId(domainId) })
            .sort({ name: 1 })
            .exec();
        for (const sub of subs) {
            const sid = `s:${sub._id}`;
            pushNode({
                id: sid,
                kind: 'subdomain',
                label: sub.name,
                subtitle: sub.source === 'manual' ? 'Manual host' : 'CT discovery',
            });
            edges.push({ source: domNodeId, target: sid });
            const bd = sub.sslHealthBreakdown;
            const tls = bd?.components?.cipher?.tlsProtocol ?? undefined;
            const ciph = bd?.components?.cipher?.cipherName ?? undefined;
            let svcSubtitle = [tls, ciph].filter(Boolean).join(' · ');
            if (!svcSubtitle) {
                svcSubtitle = sub.lastCheckedAt ? 'HTTPS endpoint' : 'Run SSL check for TLS details';
            }
            const svcId = `svc:${sub._id}`;
            pushNode({
                id: svcId,
                kind: 'service',
                label: 'HTTPS :443',
                subtitle: svcSubtitle,
            });
            const peerIp = sub.lastTlsPeerIp?.trim();
            if (peerIp) {
                const ipId = `ip:${slugIp(peerIp)}`;
                pushNode({
                    id: ipId,
                    kind: 'ip',
                    label: peerIp,
                    subtitle: 'TLS peer (last check)',
                });
                edges.push({ source: sid, target: ipId });
                edges.push({ source: ipId, target: svcId });
            }
            else {
                edges.push({ source: sid, target: svcId });
            }
        }
        return {
            domainId: domain._id.toString(),
            domainName: domain.name,
            nodes,
            edges,
        };
    }
};
exports.AttackSurfaceService = AttackSurfaceService;
exports.AttackSurfaceService = AttackSurfaceService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(domain_schema_1.Domain.name)),
    __param(1, (0, mongoose_1.InjectModel)(subdomain_schema_1.Subdomain.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], AttackSurfaceService);
//# sourceMappingURL=attack-surface.service.js.map