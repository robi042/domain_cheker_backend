import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
export type RedisClientOptions = {
    maxRetriesPerRequest: number | null;
    enableReadyCheck?: boolean;
    connectTimeout?: number;
};
export declare function createRedisFromConfig(config: ConfigService, clientOpts: RedisClientOptions): Redis;
