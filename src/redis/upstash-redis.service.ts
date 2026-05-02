import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from '@upstash/redis';

@Injectable()
export class UpstashRedisService {
  readonly client: Redis | null;

  constructor(config: ConfigService) {
    const url = config.get<string>('UPSTASH_REDIS_REST_URL')?.trim();
    const token = config.get<string>('UPSTASH_REDIS_REST_TOKEN')?.trim();
    this.client = url && token ? new Redis({ url, token }) : null;
  }

  get enabled(): boolean {
    return this.client !== null;
  }

  requireClient(): Redis {
    if (!this.client) {
      throw new Error(
        'Upstash REST Redis is not configured. Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.',
      );
    }
    return this.client;
  }
}
