import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectConnection } from '@nestjs/mongoose';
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
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.error(`Redis not reachable: ${message}`);
      if (message.includes('NOAUTH')) {
        this.logger.error(
          'Redis expects a password. For Upstash, set REDIS_URL to the full rediss://default:PASSWORD@HOST:6379 string from the console (Redis tab). UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN do not replace this for BullMQ.',
        );
      }
    } finally {
      client.disconnect();
    }
  }
}
