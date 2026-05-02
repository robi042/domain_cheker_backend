import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectConnection } from '@nestjs/mongoose';
import Redis from 'ioredis';
import type { Connection } from 'mongoose';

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
    const redisUrl = this.config.get<string>('REDIS_URL')?.trim();
    const client = redisUrl
      ? new Redis(redisUrl, {
          maxRetriesPerRequest: 2,
          connectTimeout: 10_000,
        })
      : new Redis({
          host: this.config.get<string>('REDIS_HOST', '127.0.0.1'),
          port: +this.config.get<string>('REDIS_PORT', '6379'),
          password: this.config.get<string>('REDIS_PASSWORD') || undefined,
          maxRetriesPerRequest: 2,
          connectTimeout: 10_000,
        });

    try {
      const pong = await client.ping();
      this.logger.log(`Redis connected (${pong})`);
    } catch (err) {
      this.logger.error(
        `Redis not reachable: ${err instanceof Error ? err.message : err}`,
      );
    } finally {
      client.disconnect();
    }
  }
}
