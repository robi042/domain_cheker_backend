import { ConfigService } from '@nestjs/config';
import { Redis } from '@upstash/redis';
export declare class UpstashRedisService {
    readonly client: Redis | null;
    constructor(config: ConfigService);
    get enabled(): boolean;
    requireClient(): Redis;
}
