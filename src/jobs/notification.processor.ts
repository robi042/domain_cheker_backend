import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { Types } from 'mongoose';
import { NOTIFICATION_QUEUE } from '../common/constants/queues';
import { NotificationsService } from '../modules/notifications/notifications.service';
import { NotificationType } from '../modules/notifications/schemas/notification.schema';
import { SubdomainsService } from '../modules/subdomains/subdomains.service';

@Processor(NOTIFICATION_QUEUE)
export class NotificationProcessor extends WorkerHost {
  private readonly log = new Logger(NotificationProcessor.name);

  constructor(
    private readonly notifications: NotificationsService,
    private readonly subdomains: SubdomainsService,
  ) {
    super();
  }

  async process(
    job: Job<{
      subdomainId: string;
      type: NotificationType;
      certExpiresAt?: string;
    }>,
  ): Promise<void> {
    const { subdomainId, type, certExpiresAt } = job.data;
    const sub = await this.subdomains.findById(subdomainId);
    if (!sub) {
      return;
    }

    const email = await this.notifications.resolveUserEmailForSubdomain(
      new Types.ObjectId(subdomainId),
    );
    if (!email) {
      this.log.warn(`No user email for subdomain ${subdomainId}`);
      return;
    }

    const expires = certExpiresAt ? new Date(certExpiresAt) : sub.sslExpireAt;

    try {
      await this.notifications.sendEmailAlert(email, sub.name, type, expires ?? undefined);
    } catch (e) {
      this.log.error(
        `Mail failed for ${sub.name}: ${e instanceof Error ? e.message : e}`,
      );
      throw e;
    }

    await this.notifications.logSent(
      new Types.ObjectId(subdomainId),
      type,
      expires ?? undefined,
    );
  }
}
