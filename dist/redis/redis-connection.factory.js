"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createRedisFromConfig = createRedisFromConfig;
const ioredis_1 = __importDefault(require("ioredis"));
function isUpstashHost(host) {
    return host.endsWith('.upstash.io');
}
function rejectHttpRedisUrl(redisUrl) {
    if (redisUrl.startsWith('http://') || redisUrl.startsWith('https://')) {
        throw new Error('REDIS_URL must be the Redis TCP URL (rediss://...), not the Upstash REST HTTPS URL. Copy it from Upstash → your database → Connect → Redis. UPSTASH_REDIS_REST_URL is only for @upstash/redis REST; BullMQ cannot use it.');
    }
}
function createRedisFromConfig(config, clientOpts) {
    const redisUrl = config.get('REDIS_URL')?.trim();
    if (redisUrl) {
        rejectHttpRedisUrl(redisUrl);
        return new ioredis_1.default(redisUrl, {
            maxRetriesPerRequest: clientOpts.maxRetriesPerRequest,
            enableReadyCheck: clientOpts.enableReadyCheck ?? false,
            ...(clientOpts.connectTimeout != null
                ? { connectTimeout: clientOpts.connectTimeout }
                : {}),
        });
    }
    const host = config.get('REDIS_HOST', '127.0.0.1');
    const port = +config.get('REDIS_PORT', '6379');
    const password = config.get('REDIS_PASSWORD')?.trim() || undefined;
    const tlsFlag = config.get('REDIS_TLS')?.trim();
    const tls = tlsFlag === '1' ||
        tlsFlag === 'true' ||
        isUpstashHost(host);
    return new ioredis_1.default({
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
//# sourceMappingURL=redis-connection.factory.js.map