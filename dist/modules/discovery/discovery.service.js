"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var DiscoveryService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiscoveryService = void 0;
const common_1 = require("@nestjs/common");
let DiscoveryService = DiscoveryService_1 = class DiscoveryService {
    log = new common_1.Logger(DiscoveryService_1.name);
    async fetchSubdomainsFromCrtSh(domain) {
        const q = encodeURIComponent(`%.${domain.trim().toLowerCase()}`);
        const url = `https://crt.sh/?q=${q}&output=json`;
        let rows;
        try {
            const res = await fetch(url, {
                headers: { Accept: 'application/json' },
                signal: AbortSignal.timeout(60_000),
            });
            if (!res.ok) {
                this.log.warn(`crt.sh HTTP ${res.status} for ${domain}`);
                return [];
            }
            rows = (await res.json());
        }
        catch (e) {
            this.log.warn(`crt.sh fetch failed: ${e instanceof Error ? e.message : e}`);
            return [];
        }
        const seen = new Set();
        const out = [];
        for (const row of rows) {
            const raw = row.name_value;
            if (!raw || typeof raw !== 'string') {
                continue;
            }
            for (const part of raw.split('\n')) {
                const name = this.normalizeHostname(part, domain);
                if (name && !seen.has(name)) {
                    seen.add(name);
                    out.push(name);
                }
            }
        }
        return out.sort();
    }
    normalizeHostname(raw, rootDomain) {
        const s = raw
            .trim()
            .toLowerCase()
            .replace(/^\*\./, '')
            .replace(/\.$/, '');
        if (!s || s.includes(' ')) {
            return null;
        }
        const root = rootDomain.trim().toLowerCase();
        if (s === root || s.endsWith(`.${root}`)) {
            return s;
        }
        return null;
    }
};
exports.DiscoveryService = DiscoveryService;
exports.DiscoveryService = DiscoveryService = DiscoveryService_1 = __decorate([
    (0, common_1.Injectable)()
], DiscoveryService);
//# sourceMappingURL=discovery.service.js.map