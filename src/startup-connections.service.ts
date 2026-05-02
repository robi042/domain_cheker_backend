import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectConnection } from '@nestjs/mongoose';
import Redis from 'ioredis';
import type { Connection } from 'mongoose';
import { createRedisFromConfig } from './redis/redis-connection.factory';

@Injectable()
export class StartupConnectionsService implements OnApplicationBootstrap {
  private readonly logger = new Logger(StartupConnectionsService.name);

  constructor(
    @InjectConnection() private readonly mongo: Connection,
    private readonly config: ConfigService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.logMongo();
    await this.logRedis();
  }

  private async logMongo(): Promise<void> {
    try {
      await this.whenMongoReady();
      this.logger.log('Database (MongoDB) connected');
    } catch (err) {
      this.logger.error(
        `Database (MongoDB) not ready: ${err instanceof Error ? err.message : err}`,
      );
    }
  }

  private whenMongoReady(): Promise<void> {
    if (this.mongo.readyState === 1) {
      return Promise.resolve();
    }
    return new Promise((resolve, reject) => {
      const ms = 30_000;
      const timeout = setTimeout(() => {
        cleanup();
        reject(new Error(`timeout after ${ms}ms`));
      }, ms);
      const cleanup = () => {
        clearTimeout(timeout);
        this.mongo.off('connected', onOk);
        this.mongo.off('error', onErr);
      };
      const onOk = () => {
        cleanup();
        resolve();
      };
      const onErr = (e: Error) => {
        cleanup();
        reject(e);
      };
      this.mongo.once('connected', onOk);
      this.mongo.once('error', onErr);
    });
  }

  private async logRedis(): Promise<void> {
    const client = createRedisFromConfig(this.config, {
      maxRetriesPerRequest: 2,
      enableReadyCheck: false,
      connectTimeout: 10_000,
    });

    try {
      const pong = await client.ping();
      this.logger.log(`Redis connected (${pong})`);
      await this.warnIfRedisEvictionUnsafe(client);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.error(`Redis not reachable: ${message}`);
      if (message.includes('NOAUTH')) {
        this.logger.error(
          'Redis requires AUTH: set REDIS_URL (full redis:// or rediss:// URL including password). REST-only Upstash variables cannot drive BullMQ.',
        );
      }
    } finally {
      client.disconnect();
    }
  }

  /** BullMQ breaks under LRU eviction; managed Redis often defaults to volatile-lru. */
  private async warnIfRedisEvictionUnsafe(client: Redis): Promise<void> {
    try {
      const reply = (await client.call(
        'CONFIG',
        'GET',
        'maxmemory-policy',
      )) as unknown;
      const flat = Array.isArray(reply) ? reply.map(String) : [];
      let policy = '';
      for (let i = 0; i + 1 < flat.length; i += 2) {
        if (flat[i] === 'maxmemory-policy') policy = flat[i + 1];
      }
      if (!policy || policy === 'noeviction') return;
      this.logger.warn(
        `Redis maxmemory-policy="${policy}" — BullMQ needs "noeviction" or queues/jobs may not run. ` +
          `Redis Cloud / Elastic: open your database → Configuration / Advanced → set Eviction to noeviction, then restart this app.`,
      );
    } catch {
      /* CONFIG GET often blocked on managed Redis */
    }
  }
}
