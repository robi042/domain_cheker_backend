import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as nodemailer from 'nodemailer';
import { Model, Types } from 'mongoose';
import { Domain, DomainDocument } from '../domains/schemas/domain.schema';
import {
  Notification,
  NotificationDocument,
  NotificationType,
} from './schemas/notification.schema';
import { Subdomain, SubdomainDocument } from '../subdomains/schemas/subdomain.schema';
import { User, UserDocument } from '../users/schemas/user.schema';

@Injectable()
export class NotificationsService {
  private readonly log = new Logger(NotificationsService.name);

  constructor(
    @InjectModel(Notification.name)
    private readonly notificationModel: Model<NotificationDocument>,
    @InjectModel(Subdomain.name) private readonly subModel: Model<SubdomainDocument>,
    @InjectModel(Domain.name) private readonly domainModel: Model<DomainDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async listForUser(userId: string): Promise<NotificationDocument[]> {
    const domains = await this.domainModel
      .find({ userId: new Types.ObjectId(userId) })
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

  async shouldSendNotification(
    subdomainId: Types.ObjectId,
    type: NotificationType,
    certExpiresAt?: Date,
  ): Promise<boolean> {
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

  async logSent(
    subdomainId: Types.ObjectId,
    type: NotificationType,
    certExpiresAt?: Date,
  ): Promise<void> {
    await this.notificationModel.create({
      subdomainId,
      type,
      sentAt: new Date(),
      certExpiresAt,
    });
  }

  async sendEmailAlert(
    userEmail: string,
    subdomainName: string,
    type: NotificationType,
    expires?: Date,
  ): Promise<void> {
    const url = process.env.SMTP_URL;
    const host = process.env.SMTP_HOST;
    const transporter =
      url || host
        ? nodemailer.createTransport(
            url || {
              host,
              port: +(process.env.SMTP_PORT || '587'),
              secure: process.env.SMTP_SECURE === 'true',
              auth:
                process.env.SMTP_USER && process.env.SMTP_PASS
                  ? {
                      user: process.env.SMTP_USER,
                      pass: process.env.SMTP_PASS,
                    }
                  : undefined,
            },
          )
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

  async resolveUserEmailForSubdomain(subdomainId: Types.ObjectId): Promise<string | null> {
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
}
