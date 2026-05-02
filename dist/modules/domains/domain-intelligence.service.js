"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var DomainIntelligenceService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DomainIntelligenceService = void 0;
const common_1 = require("@nestjs/common");
const dns = __importStar(require("dns/promises"));
const http = __importStar(require("http"));
function fetchJsonHttp(url, timeoutMs = 12000) {
    return new Promise((resolve, reject) => {
        const req = http.get(url, { headers: { Accept: 'application/json' }, timeout: timeoutMs }, (res) => {
            const chunks = [];
            res.on('data', (c) => chunks.push(c));
            res.on('end', () => {
                try {
                    const body = Buffer.concat(chunks).toString('utf8');
                    resolve(JSON.parse(body));
                }
                catch (e) {
                    reject(e);
                }
            });
        });
        req.on('error', reject);
        req.on('timeout', () => {
            req.destroy(new Error('timeout'));
        });
    });
}
function daysBetween(from, to) {
    return Math.floor((to.getTime() - from.getTime()) / (24 * 60 * 60 * 1000));
}
function parseWhoisDate(raw) {
    if (typeof raw !== 'string' || !raw.trim())
        return undefined;
    const d = new Date(raw.trim());
    return Number.isNaN(d.getTime()) ? undefined : d;
}
let DomainIntelligenceService = DomainIntelligenceService_1 = class DomainIntelligenceService {
    log = new common_1.Logger(DomainIntelligenceService_1.name);
    async collect(hostname) {
        const root = hostname.trim().toLowerCase();
        const snapshot = {
            fetchedAt: new Date().toISOString(),
            dns: {},
            whois: {},
            hosting: {},
        };
        const dnsPart = snapshot.dns;
        try {
            const [a, aaaa, mx, txt, ns] = await Promise.all([
                dns.resolve4(root).catch(() => []),
                dns.resolve6(root).catch(() => []),
                dns.resolveMx(root).catch(() => []),
                dns.resolveTxt(root).catch(() => []),
                dns.resolveNs(root).catch(() => []),
            ]);
            dnsPart.a = a.length ? a : undefined;
            dnsPart.aaaa = aaaa.length ? aaaa : undefined;
            dnsPart.mx = mx.length
                ? [...mx]
                    .sort((x, y) => x.priority - y.priority)
                    .map((r) => ({ exchange: r.exchange, priority: r.priority }))
                : undefined;
            dnsPart.txt = txt.length
                ? txt.map((chunk) => chunk.join('')).filter(Boolean)
                : undefined;
            dnsPart.ns = ns.length ? ns.map((n) => n.toLowerCase()) : undefined;
        }
        catch (e) {
            dnsPart.error = e instanceof Error ? e.message : 'DNS lookup failed';
        }
        const ip = dnsPart.a?.[0] ??
            dnsPart.aaaa?.[0];
        if (ip) {
            try {
                const fields = 'status,message,country,regionName,city,lat,lon,isp,query';
                const url = `http://ip-api.com/json/${encodeURIComponent(ip)}?fields=${fields}`;
                const geo = await fetchJsonHttp(url);
                if (geo.status === 'success') {
                    snapshot.hosting = {
                        ip: geo.query ?? ip,
                        country: geo.country,
                        region: geo.regionName,
                        city: geo.city,
                        isp: geo.isp,
                        lat: geo.lat,
                        lon: geo.lon,
                    };
                }
                else {
                    snapshot.hosting = {
                        ip,
                        error: geo.message ?? 'Geo lookup failed',
                    };
                }
            }
            catch (e) {
                snapshot.hosting = {
                    ip,
                    error: e instanceof Error ? e.message : 'Geo lookup failed',
                };
            }
        }
        try {
            const whoiser = await import('whoiser');
            const raw = await whoiser.whoisDomain(root);
            const first = whoiser.firstResult(raw);
            const created = parseWhoisDate(first['Creation Date']) ??
                parseWhoisDate(first['Created Date']) ??
                parseWhoisDate(first['created']);
            const updated = parseWhoisDate(first['Updated Date']) ??
                parseWhoisDate(first['Last Updated Date']) ??
                parseWhoisDate(first['updated']);
            const expiry = parseWhoisDate(first['Registry Expiry Date']) ??
                parseWhoisDate(first['Registrar Registration Expiration Date']) ??
                parseWhoisDate(first['Expiry Date']) ??
                parseWhoisDate(first['expiry']);
            const registrar = typeof first['Registrar'] === 'string'
                ? first['Registrar']
                : typeof first['registrar'] === 'string'
                    ? first['registrar']
                    : undefined;
            const registryDomainId = typeof first['Registry Domain ID'] === 'string'
                ? first['Registry Domain ID']
                : typeof first['domain_id'] === 'string'
                    ? first.domain_id
                    : undefined;
            let status;
            const statusRaw = first['Domain Status'] ?? first['status'];
            if (Array.isArray(statusRaw)) {
                status = statusRaw.map(String);
            }
            else if (typeof statusRaw === 'string') {
                status = statusRaw.split(/\s+/).filter(Boolean);
            }
            const now = new Date();
            snapshot.whois = {
                registrar,
                registryDomainId,
                createdDate: created?.toISOString(),
                updatedDate: updated?.toISOString(),
                expiryDate: expiry?.toISOString(),
                domainAgeDays: created ? Math.max(0, daysBetween(created, now)) : undefined,
                status,
            };
        }
        catch (e) {
            snapshot.whois = {
                error: e instanceof Error ? e.message : 'WHOIS lookup failed',
            };
        }
        return snapshot;
    }
};
exports.DomainIntelligenceService = DomainIntelligenceService;
exports.DomainIntelligenceService = DomainIntelligenceService = DomainIntelligenceService_1 = __decorate([
    (0, common_1.Injectable)()
], DomainIntelligenceService);
//# sourceMappingURL=domain-intelligence.service.js.map