import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Job, Queue } from 'bullmq';
import { Types } from 'mongoose';
import {
  NOTIFICATION_QUEUE,
  SSL_CHECK_QUEUE,
} from '../common/constants/queues';
import { NotificationsService } from '../modules/notifications/notifications.service';
import { SslService } from '../modules/ssl/ssl.service';
import { SslHealthService } from '../modules/ssl/ssl-health.service';
import { SubdomainsService } from '../modules/subdomains/subdomains.service';
import { NotificationType } from '../modules/notifications/schemas/notification.schema';

@Processor(SSL_CHECK_QUEUE)
export class SslCheckProcessor extends WorkerHost {
  private readonly log = new Logger(SslCheckProcessor.name);

  constructor(
    private readonly subdomains: SubdomainsService,
    private readonly ssl: SslService,
    private readonly sslHealth: SslHealthService,
    private readonly notifications: NotificationsService,
    @InjectQueue(NOTIFICATION_QUEUE)
    private readonly notificationQueue: Queue,
  ) {
    super();
  }

  async process(job: Job<{ subdomainId: string }>): Promise<void> {
    const { subdomainId } = job.data;
    const sub = await this.subdomains.findById(subdomainId);
    if (!sub) {
      this.log.warn(`Subdomain ${subdomainId} not found`);
      return;
    }

    const cert = await this.ssl.getCertificateDetails(sub.name);
    const { sslExpireAt, sslIssuedAt, sslIssuer, cipherName, tlsProtocol, peerIp, error } =
      cert;
    const now = new Date();

    let status: 'active' | 'expired' = 'active';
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

    const sslUpdate: Parameters<SubdomainsService['updateSslFields']>[1] = {
      lastCheckedAt: now,
      status,
      sslHealthScore: health.score,
      sslHealthStatus: health.statusLabel,
      sslHealthBreakdown: health as unknown as Record<string, unknown>,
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

    const daysLeft =
      sslExpireAt != null
        ? Math.ceil((sslExpireAt.getTime() - now.getTime()) / 86_400_000)
        : -1;

    let alertType: NotificationType | null = null;
    if (!sslExpireAt || daysLeft < 0 || status === 'expired') {
      alertType = 'expired';
    } else if (daysLeft <= 3) {
      alertType = '3_days';
    } else if (daysLeft <= 7) {
      alertType = '7_days';
    }

    if (!alertType) {
      return;
    }

    const sid = new Types.ObjectId(subdomainId);
    const ok = await this.notifications.shouldSendNotification(
      sid,
      alertType,
      sslExpireAt ?? undefined,
    );
    if (!ok) {
      return;
    }

    await this.notificationQueue.add(
      'notify',
      {
        subdomainId,
        type: alertType,
        certExpiresAt: sslExpireAt?.toISOString(),
      },
      { jobId: `notify-${subdomainId}-${alertType}-${sslExpireAt?.getTime() ?? 'na'}` },
    );
  }
}
