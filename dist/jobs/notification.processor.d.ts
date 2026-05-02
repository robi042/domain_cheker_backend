import { WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { NotificationsService } from '../modules/notifications/notifications.service';
import { NotificationType } from '../modules/notifications/schemas/notification.schema';
import { SubdomainsService } from '../modules/subdomains/subdomains.service';
export declare class NotificationProcessor extends WorkerHost {
    private readonly notifications;
    private readonly subdomains;
    private readonly log;
    constructor(notifications: NotificationsService, subdomains: SubdomainsService);
    process(job: Job<{
        subdomainId: string;
        type: NotificationType;
        certExpiresAt?: string;
    }>): Promise<void>;
}
