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
var SslService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SslService = void 0;
const common_1 = require("@nestjs/common");
const tls = __importStar(require("tls"));
function normalizePeerIp(socket) {
    const raw = socket.remoteAddress;
    if (!raw)
        return null;
    const v = raw.replace(/^::ffff:/i, '').trim();
    return v || null;
}
function formatIssuer(issuer) {
    if (issuer == null) {
        return null;
    }
    if (typeof issuer === 'string') {
        const s = issuer.trim();
        return s || null;
    }
    const parts = [];
    const order = ['CN', 'O', 'OU', 'C', 'ST', 'L'];
    for (const k of order) {
        const v = issuer[k];
        if (typeof v === 'string' && v.trim()) {
            parts.push(`${k}=${v.trim()}`);
        }
    }
    for (const [k, v] of Object.entries(issuer)) {
        if (order.includes(k)) {
            continue;
        }
        if (typeof v === 'string' && v.trim()) {
            parts.push(`${k}=${v.trim()}`);
        }
    }
    return parts.length ? parts.join(', ') : null;
}
let SslService = SslService_1 = class SslService {
    log = new common_1.Logger(SslService_1.name);
    async getCertificateDetails(hostname) {
        const host = hostname.trim().toLowerCase();
        return new Promise((resolve) => {
            const socket = tls.connect(443, host, { servername: host, rejectUnauthorized: false }, () => {
                try {
                    const peerIp = normalizePeerIp(socket);
                    const cert = socket.getPeerCertificate(false);
                    const cipherObj = socket.getCipher();
                    const cipherName = cipherObj
                        ? cipherObj.standardName || cipherObj.name || null
                        : null;
                    const tlsProtocol = typeof socket.getProtocol === 'function' ? socket.getProtocol() : null;
                    socket.end();
                    if (!cert?.valid_to) {
                        resolve({
                            sslExpireAt: null,
                            sslIssuedAt: cert?.valid_from ? new Date(cert.valid_from) : null,
                            sslIssuer: formatIssuer(cert?.issuer),
                            cipherName,
                            tlsProtocol,
                            peerIp,
                            error: !cert || Object.keys(cert).length === 0 ? 'No certificate' : 'No valid_to on certificate',
                        });
                        return;
                    }
                    resolve({
                        sslExpireAt: new Date(cert.valid_to),
                        sslIssuedAt: cert.valid_from ? new Date(cert.valid_from) : null,
                        sslIssuer: formatIssuer(cert.issuer),
                        cipherName,
                        tlsProtocol,
                        peerIp,
                    });
                }
                catch (e) {
                    resolve({
                        sslExpireAt: null,
                        sslIssuedAt: null,
                        sslIssuer: null,
                        peerIp: normalizePeerIp(socket),
                        error: e instanceof Error ? e.message : 'Cert parse error',
                    });
                }
            });
            socket.on('error', (err) => {
                const peerIp = normalizePeerIp(socket);
                socket.destroy();
                this.log.warn(`TLS error for ${host}: ${err.message}`);
                resolve({
                    sslExpireAt: null,
                    sslIssuedAt: null,
                    sslIssuer: null,
                    peerIp,
                    error: err.message,
                });
            });
            socket.setTimeout(15_000, () => {
                const peerIp = normalizePeerIp(socket);
                socket.destroy();
                resolve({
                    sslExpireAt: null,
                    sslIssuedAt: null,
                    sslIssuer: null,
                    peerIp,
                    error: 'TLS timeout',
                });
            });
        });
    }
    async getCertificateExpiry(hostname) {
        const r = await this.getCertificateDetails(hostname);
        return { sslExpireAt: r.sslExpireAt, error: r.error };
    }
};
exports.SslService = SslService;
exports.SslService = SslService = SslService_1 = __decorate([
    (0, common_1.Injectable)()
], SslService);
//# sourceMappingURL=ssl.service.js.map