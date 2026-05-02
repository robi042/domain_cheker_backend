import { Model, Types } from 'mongoose';
import { DomainDocument } from '../domains/schemas/domain.schema';
import { NotificationDocument, NotificationType } from './schemas/notification.schema';
import { SubdomainDocument } from '../subdomains/schemas/subdomain.schema';
import { UserDocument } from '../users/schemas/user.schema';
export declare class NotificationsService {
    private readonly notificationModel;
    private readonly subModel;
    private readonly domainModel;
    private readonly userModel;
    private readonly log;
    constructor(notificationModel: Model<NotificationDocument>, subModel: Model<SubdomainDocument>, domainModel: Model<DomainDocument>, userModel: Model<UserDocument>);
    listForUser(userId: string): Promise<NotificationDocument[]>;
    shouldSendNotification(subdomainId: Types.ObjectId, type: NotificationType, certExpiresAt?: Date): Promise<boolean>;
    logSent(subdomainId: Types.ObjectId, type: NotificationType, certExpiresAt?: Date): Promise<void>;
    sendEmailAlert(userEmail: string, subdomainName: string, type: NotificationType, expires?: Date): Promise<void>;
    resolveUserEmailForSubdomain(subdomainId: Types.ObjectId): Promise<string | null>;
}
