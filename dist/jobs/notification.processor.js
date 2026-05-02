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
var NotificationProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const mongoose_1 = require("mongoose");
const queues_1 = require("../common/constants/queues");
const notifications_service_1 = require("../modules/notifications/notifications.service");
const subdomains_service_1 = require("../modules/subdomains/subdomains.service");
let NotificationProcessor = NotificationProcessor_1 = class NotificationProcessor extends bullmq_1.WorkerHost {
    notifications;
    subdomains;
    log = new common_1.Logger(NotificationProcessor_1.name);
    constructor(notifications, subdomains) {
        super();
        this.notifications = notifications;
        this.subdomains = subdomains;
    }
    async process(job) {
        const { subdomainId, type, certExpiresAt } = job.data;
        const sub = await this.subdomains.findById(subdomainId);
        if (!sub) {
            return;
        }
        const email = await this.notifications.resolveUserEmailForSubdomain(new mongoose_1.Types.ObjectId(subdomainId));
        if (!email) {
            this.log.warn(`No user email for subdomain ${subdomainId}`);
            return;
        }
        const expires = certExpiresAt ? new Date(certExpiresAt) : sub.sslExpireAt;
        try {
            await this.notifications.sendEmailAlert(email, sub.name, type, expires ?? undefined);
        }
        catch (e) {
            this.log.error(`Mail failed for ${sub.name}: ${e instanceof Error ? e.message : e}`);
            throw e;
        }
        await this.notifications.logSent(new mongoose_1.Types.ObjectId(subdomainId), type, expires ?? undefined);
    }
};
exports.NotificationProcessor = NotificationProcessor;
exports.NotificationProcessor = NotificationProcessor = NotificationProcessor_1 = __decorate([
    (0, bullmq_1.Processor)(queues_1.NOTIFICATION_QUEUE),
    __metadata("design:paramtypes", [notifications_service_1.NotificationsService,
        subdomains_service_1.SubdomainsService])
], NotificationProcessor);
//# sourceMappingURL=notification.processor.js.map