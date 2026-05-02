import { OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Connection } from 'mongoose';
export declare class StartupConnectionsService implements OnApplicationBootstrap {
    private readonly mongo;
    private readonly config;
    private readonly logger;
    constructor(mongo: Connection, config: ConfigService);
    onApplicationBootstrap(): Promise<void>;
    private logMongo;
    private whenMongoReady;
    private logRedis;
    private warnIfRedisEvictionUnsafe;
}
