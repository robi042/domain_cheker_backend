import { WorkerHost } from '@nestjs/bullmq';
import { Job, Queue } from 'bullmq';
import { NotificationsService } from '../modules/notifications/notifications.service';
import { SslService } from '../modules/ssl/ssl.service';
import { SslHealthService } from '../modules/ssl/ssl-health.service';
import { SubdomainsService } from '../modules/subdomains/subdomains.service';
export declare class SslCheckProcessor extends WorkerHost {
    private readonly subdomains;
    private readonly ssl;
    private readonly sslHealth;
    private readonly notifications;
    private readonly notificationQueue;
    private readonly log;
    constructor(subdomains: SubdomainsService, ssl: SslService, sslHealth: SslHealthService, notifications: NotificationsService, notificationQueue: Queue);
    process(job: Job<{
        subdomainId: string;
    }>): Promise<void>;
}
