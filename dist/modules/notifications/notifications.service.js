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
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var NotificationsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const nodemailer = __importStar(require("nodemailer"));
const mongoose_2 = require("mongoose");
const domain_schema_1 = require("../domains/schemas/domain.schema");
const notification_schema_1 = require("./schemas/notification.schema");
const subdomain_schema_1 = require("../subdomains/schemas/subdomain.schema");
const user_schema_1 = require("../users/schemas/user.schema");
let NotificationsService = NotificationsService_1 = class NotificationsService {
    notificationModel;
    subModel;
    domainModel;
    userModel;
    log = new common_1.Logger(NotificationsService_1.name);
    constructor(notificationModel, subModel, domainModel, userModel) {
        this.notificationModel = notificationModel;
        this.subModel = subModel;
        this.domainModel = domainModel;
        this.userModel = userModel;
    }
    async listForUser(userId) {
        const domains = await this.domainModel
            .find({ userId: new mongoose_2.Types.ObjectId(userId) })
            .select('_id')
            .lean()
            .exec();
        const domainIds = domains.map((d) => d._id);
        const subs = await this.subModel
            .find({ domainId: { $in: domainIds } })
            .select('_id')
            .lean()
            .exec();
        const subIds = subs.map((s) => s._id);
        return this.notificationModel
            .find({ subdomainId: { $in: subIds } })
            .populate('subdomainId', 'name')
            .sort({ sentAt: -1 })
            .limit(200)
            .exec();
    }
    async shouldSendNotification(subdomainId, type, certExpiresAt) {
        const existing = certExpiresAt
            ? await this.notificationModel
                .findOne({ subdomainId, type, certExpiresAt })
                .exec()
            : await this.notificationModel
                .findOne({
                subdomainId,
                type,
                $or: [{ certExpiresAt: null }, { certExpiresAt: { $exists: false } }],
            })
                .exec();
        return !existing;
    }
    async logSent(subdomainId, type, certExpiresAt) {
        await this.notificationModel.create({
            subdomainId,
            type,
            sentAt: new Date(),
            certExpiresAt,
        });
    }
    async sendEmailAlert(userEmail, subdomainName, type, expires) {
        const url = process.env.SMTP_URL;
        const host = process.env.SMTP_HOST;
        const transporter = url || host
            ? nodemailer.createTransport(url || {
                host,
                port: +(process.env.SMTP_PORT || '587'),
                secure: process.env.SMTP_SECURE === 'true',
                auth: process.env.SMTP_USER && process.env.SMTP_PASS
                    ? {
                        user: process.env.SMTP_USER,
                        pass: process.env.SMTP_PASS,
                    }
                    : undefined,
            })
            : null;
        const subject = `[SSL] ${subdomainName} — ${type.replace('_', ' ')}`;
        const body = [
            `Host: ${subdomainName}`,
            `Alert: ${type}`,
            expires ? `Certificate expires: ${expires.toISOString()}` : '',
            '',
            'This message was sent by your SSL monitoring app.',
        ]
            .filter(Boolean)
            .join('\n');
        if (!transporter) {
            this.log.warn(`SMTP not configured; would notify ${userEmail}: ${subject}`);
            return;
        }
        const from = process.env.MAIL_FROM || process.env.SMTP_USER || 'noreply@localhost';
        await transporter.sendMail({
            from,
            to: userEmail,
            subject,
            text: body,
        });
    }
    async resolveUserEmailForSubdomain(subdomainId) {
        const sub = await this.subModel.findById(subdomainId).exec();
        if (!sub) {
            return null;
        }
        const domain = await this.domainModel.findById(sub.domainId).exec();
        if (!domain) {
            return null;
        }
        const user = await this.userModel.findById(domain.userId).exec();
        return user?.email ?? null;
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = NotificationsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(notification_schema_1.Notification.name)),
    __param(1, (0, mongoose_1.InjectModel)(subdomain_schema_1.Subdomain.name)),
    __param(2, (0, mongoose_1.InjectModel)(domain_schema_1.Domain.name)),
    __param(3, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map