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
var SslCheckProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SslCheckProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const bullmq_2 = require("@nestjs/bullmq");
const bullmq_3 = require("bullmq");
const mongoose_1 = require("mongoose");
const queues_1 = require("../common/constants/queues");
const notifications_service_1 = require("../modules/notifications/notifications.service");
const ssl_service_1 = require("../modules/ssl/ssl.service");
const ssl_health_service_1 = require("../modules/ssl/ssl-health.service");
const subdomains_service_1 = require("../modules/subdomains/subdomains.service");
let SslCheckProcessor = SslCheckProcessor_1 = class SslCheckProcessor extends bullmq_1.WorkerHost {
    subdomains;
    ssl;
    sslHealth;
    notifications;
    notificationQueue;
    log = new common_1.Logger(SslCheckProcessor_1.name);
    constructor(subdomains, ssl, sslHealth, notifications, notificationQueue) {
        super();
        this.subdomains = subdomains;
        this.ssl = ssl;
        this.sslHealth = sslHealth;
        this.notifications = notifications;
        this.notificationQueue = notificationQueue;
    }
    async process(job) {
        const { subdomainId } = job.data;
        const sub = await this.subdomains.findById(subdomainId);
        if (!sub) {
            this.log.warn(`Subdomain ${subdomainId} not found`);
            return;
        }
        const cert = await this.ssl.getCertificateDetails(sub.name);
        const { sslExpireAt, sslIssuedAt, sslIssuer, cipherName, tlsProtocol, peerIp, error } = cert;
        const now = new Date();
        let status = 'active';
        if (sslExpireAt && sslExpireAt <= now) {
            status = 'expired';
        }
        if (!sslExpireAt && error) {
            status = 'expired';
        }
        const health = await this.sslHealth.evaluate(sub.name, {
            sslExpireAt,
            tlsError: Boolean(error),
            cipherName,
            tlsProtocol,
        });
        const sslUpdate = {
            lastCheckedAt: now,
            status,
            sslHealthScore: health.score,
            sslHealthStatus: health.statusLabel,
            sslHealthBreakdown: health,
        };
        if (sslExpireAt) {
            sslUpdate.sslExpireAt = sslExpireAt;
            sslUpdate.sslIssuedAt = sslIssuedAt ?? undefined;
            sslUpdate.sslIssuer = sslIssuer ?? undefined;
        }
        if (peerIp) {
            sslUpdate.lastTlsPeerIp = peerIp;
        }
        await this.subdomains.updateSslFields(subdomainId, sslUpdate);
        const daysLeft = sslExpireAt != null
            ? Math.ceil((sslExpireAt.getTime() - now.getTime()) / 86_400_000)
            : -1;
        let alertType = null;
        if (!sslExpireAt || daysLeft < 0 || status === 'expired') {
            alertType = 'expired';
        }
        else if (daysLeft <= 3) {
            alertType = '3_days';
        }
        else if (daysLeft <= 7) {
            alertType = '7_days';
        }
        if (!alertType) {
            return;
        }
        const sid = new mongoose_1.Types.ObjectId(subdomainId);
        const ok = await this.notifications.shouldSendNotification(sid, alertType, sslExpireAt ?? undefined);
        if (!ok) {
            return;
        }
        await this.notificationQueue.add('notify', {
            subdomainId,
            type: alertType,
            certExpiresAt: sslExpireAt?.toISOString(),
        }, { jobId: `notify-${subdomainId}-${alertType}-${sslExpireAt?.getTime() ?? 'na'}` });
    }
};
exports.SslCheckProcessor = SslCheckProcessor;
exports.SslCheckProcessor = SslCheckProcessor = SslCheckProcessor_1 = __decorate([
    (0, bullmq_1.Processor)(queues_1.SSL_CHECK_QUEUE),
    __param(4, (0, bullmq_2.InjectQueue)(queues_1.NOTIFICATION_QUEUE)),
    __metadata("design:paramtypes", [subdomains_service_1.SubdomainsService,
        ssl_service_1.SslService,
        ssl_health_service_1.SslHealthService,
        notifications_service_1.NotificationsService,
        bullmq_3.Queue])
], SslCheckProcessor);
//# sourceMappingURL=ssl-check.processor.js.map