import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

function isUpstashHost(host: string): boolean {
  return host.endsWith('.upstash.io');
}

function rejectHttpRedisUrl(redisUrl: string): void {
  if (redisUrl.startsWith('http://') || redisUrl.startsWith('https://')) {
    throw new Error(
      'REDIS_URL must be the Redis TCP URL (rediss://...), not the Upstash REST HTTPS URL. Copy it from Upstash → your database → Connect → Redis. UPSTASH_REDIS_REST_URL is only for @upstash/redis REST; BullMQ cannot use it.',
    );
  }
}

export type RedisClientOptions = {
  maxRetriesPerRequest: number | null;
  enableReadyCheck?: boolean;
  connectTimeout?: number;
};

/**
 * BullMQ / ioredis connection. Uses REDIS_URL or REDIS_HOST + REDIS_PORT (+ optional REDIS_PASSWORD).
 * Upstash TCP requires TLS when using host/port form (auto-enabled for *.upstash.io).
 */
export function createRedisFromConfig(
  config: ConfigService,
  clientOpts: RedisClientOptions,
): Redis {
  const redisUrl = config.get<string>('REDIS_URL')?.trim();
  if (redisUrl) {
    rejectHttpRedisUrl(redisUrl);
    return new Redis(redisUrl, {
      maxRetriesPerRequest: clientOpts.maxRetriesPerRequest,
      enableReadyCheck: clientOpts.enableReadyCheck ?? false,
      ...(clientOpts.connectTimeout != null
        ? { connectTimeout: clientOpts.connectTimeout }
        : {}),
    });
  }

  const host = config.get<string>('REDIS_HOST', '127.0.0.1');
  const port = +config.get<string>('REDIS_PORT', '6379');
  const password = config.get<string>('REDIS_PASSWORD')?.trim() || undefined;
  const tlsFlag = config.get<string>('REDIS_TLS')?.trim();
  const tls =
    tlsFlag === '1' ||
    tlsFlag === 'true' ||
    isUpstashHost(host);

  return new Redis({
    host,
    port,
    password,
    ...(tls ? { tls: {} } : {}),
    maxRetriesPerRequest: clientOpts.maxRetriesPerRequest,
    enableReadyCheck: clientOpts.enableReadyCheck ?? false,
    ...(clientOpts.connectTimeout != null
      ? { connectTimeout: clientOpts.connectTimeout }
      : {}),
  });
}
