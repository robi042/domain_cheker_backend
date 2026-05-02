"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var SslHealthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SslHealthService = void 0;
const common_1 = require("@nestjs/common");
const W_EXPIRY = 40;
const W_CIPHER = 25;
const W_REDIRECT = 20;
const W_HSTS = 15;
let SslHealthService = SslHealthService_1 = class SslHealthService {
    log = new common_1.Logger(SslHealthService_1.name);
    async evaluate(hostname, tls) {
        const host = hostname.trim().toLowerCase();
        const expiryPts = this.scoreExpiry(tls.sslExpireAt, tls.tlsError === true);
        const { points: cipherPts, weak, cipherName, tlsProtocol } = this.scoreCipher(tls.cipherName, tls.tlsProtocol);
        const [redirectResult, hstsResult] = await Promise.all([
            this.checkHttpToHttps(host),
            this.checkHsts(host),
        ]);
        const score = Math.min(100, Math.max(0, Math.round(expiryPts + cipherPts + redirectResult.points + hstsResult.points)));
        const statusKey = this.riskKey(score);
        const statusLabel = this.riskLabel(score);
        const daysLeft = tls.sslExpireAt != null
            ? Math.ceil((tls.sslExpireAt.getTime() - Date.now()) / 86_400_000)
            : undefined;
        return {
            score,
            statusLabel,
            statusKey,
            components: {
                expiry: { points: Math.round(expiryPts * 10) / 10, max: W_EXPIRY, daysLeft },
                cipher: {
                    points: Math.round(cipherPts * 10) / 10,
                    max: W_CIPHER,
                    weakCipherDetected: weak,
                    cipherName: cipherName ?? tls.cipherName,
                    tlsProtocol: tlsProtocol ?? tls.tlsProtocol,
                },
                redirect: {
                    points: Math.round(redirectResult.points * 10) / 10,
                    max: W_REDIRECT,
                    httpRedirectsToHttps: redirectResult.redirects,
                    note: redirectResult.note,
                },
                hsts: {
                    points: Math.round(hstsResult.points * 10) / 10,
                    max: W_HSTS,
                    enabled: hstsResult.enabled,
                },
            },
        };
    }
    scoreExpiry(expiry, tlsFailed) {
        if (tlsFailed || !expiry) {
            return 0;
        }
        const days = Math.ceil((expiry.getTime() - Date.now()) / 86_400_000);
        if (days < 0) {
            return 0;
        }
        if (days <= 7) {
            return W_EXPIRY * 0.22;
        }
        if (days <= 30) {
            return W_EXPIRY * 0.48;
        }
        if (days <= 90) {
            return W_EXPIRY * 0.78;
        }
        return W_EXPIRY;
    }
    scoreCipher(cipherName, protocol) {
        const proto = protocol ?? undefined;
        if (!cipherName) {
            return {
                points: W_CIPHER * 0.32,
                weak: true,
                cipherName,
                tlsProtocol: proto,
            };
        }
        const u = cipherName.toUpperCase();
        const weakTokens = ['RC4', 'DES', 'MD5', 'NULL', 'EXPORT', 'ANON'];
        if (weakTokens.some((t) => u.includes(t))) {
            return { points: 0, weak: true, cipherName, tlsProtocol: proto };
        }
        if (proto === 'TLSv1' || proto === 'TLSv1.1') {
            return {
                points: W_CIPHER * 0.38,
                weak: true,
                cipherName,
                tlsProtocol: proto,
            };
        }
        return { points: W_CIPHER, weak: false, cipherName, tlsProtocol: proto };
    }
    async checkHttpToHttps(host) {
        try {
            const r = await fetch(`http://${host}/`, {
                redirect: 'follow',
                signal: AbortSignal.timeout(12_000),
                headers: { 'User-Agent': 'SSLMonitor/1.0 (health; +https://localhost)' },
            });
            const final = r.url;
            const toHttps = final.startsWith('https://');
            return {
                points: toHttps ? W_REDIRECT : W_REDIRECT * 0.12,
                redirects: toHttps,
                note: toHttps ? undefined : 'HTTP did not end on HTTPS',
            };
        }
        catch (e) {
            const msg = e instanceof Error ? e.message : String(e);
            this.log.debug(`HTTP redirect check skipped for ${host}: ${msg}`);
            return {
                points: W_REDIRECT * 0.55,
                redirects: null,
                note: 'HTTP unavailable or timed out — neutral credit',
            };
        }
    }
    async checkHsts(host) {
        try {
            let r = await fetch(`https://${host}/`, {
                method: 'HEAD',
                redirect: 'manual',
                signal: AbortSignal.timeout(12_000),
                headers: { 'User-Agent': 'SSLMonitor/1.0 (health; +https://localhost)' },
            });
            let hsts = r.headers.get('strict-transport-security');
            if (!hsts && (r.status === 405 || r.status >= 500 || r.status === 403)) {
                r = await fetch(`https://${host}/`, {
                    method: 'GET',
                    redirect: 'follow',
                    signal: AbortSignal.timeout(12_000),
                    headers: { 'User-Agent': 'SSLMonitor/1.0 (health; +https://localhost)' },
                });
                hsts = r.headers.get('strict-transport-security');
            }
            else if (!hsts && r.status >= 300 && r.status < 400) {
                r = await fetch(`https://${host}/`, {
                    method: 'GET',
                    redirect: 'follow',
                    signal: AbortSignal.timeout(12_000),
                    headers: { 'User-Agent': 'SSLMonitor/1.0 (health; +https://localhost)' },
                });
                hsts = r.headers.get('strict-transport-security');
            }
            const present = Boolean(hsts?.trim());
            return { points: present ? W_HSTS : 0, enabled: present };
        }
        catch (e) {
            const msg = e instanceof Error ? e.message : String(e);
            this.log.debug(`HSTS check failed for ${host}: ${msg}`);
            return { points: 0, enabled: null };
        }
    }
    riskKey(score) {
        if (score >= 80) {
            return 'low';
        }
        if (score >= 60) {
            return 'medium';
        }
        if (score >= 40) {
            return 'high';
        }
        return 'critical';
    }
    riskLabel(score) {
        if (score >= 80) {
            return 'Low Risk';
        }
        if (score >= 60) {
            return 'Medium Risk';
        }
        if (score >= 40) {
            return 'High Risk';
        }
        return 'Critical';
    }
};
exports.SslHealthService = SslHealthService;
exports.SslHealthService = SslHealthService = SslHealthService_1 = __decorate([
    (0, common_1.Injectable)()
], SslHealthService);
//# sourceMappingURL=ssl-health.service.js.map