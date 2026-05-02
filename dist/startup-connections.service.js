"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var StartupConnectionsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.StartupConnectionsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const mongoose_1 = require("@nestjs/mongoose");
const redis_connection_factory_1 = require("./redis/redis-connection.factory");
let StartupConnectionsService = StartupConnectionsService_1 = class StartupConnectionsService {
    mongo;
    config;
    logger = new common_1.Logger(StartupConnectionsService_1.name);
    constructor(mongo, config) {
        this.mongo = mongo;
        this.config = config;
    }
    async onApplicationBootstrap() {
        await this.logMongo();
        await this.logRedis();
    }
    async logMongo() {
        try {
            await this.whenMongoReady();
            this.logger.log('Database (MongoDB) connected');
        }
        catch (err) {
            this.logger.error(`Database (MongoDB) not ready: ${err instanceof Error ? err.message : err}`);
        }
    }
    whenMongoReady() {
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
            const onErr = (e) => {
                cleanup();
                reject(e);
            };
            this.mongo.once('connected', onOk);
            this.mongo.once('error', onErr);
        });
    }
    async logRedis() {
        const client = (0, redis_connection_factory_1.createRedisFromConfig)(this.config, {
            maxRetriesPerRequest: 2,
            enableReadyCheck: false,
            connectTimeout: 10_000,
        });
        try {
            const pong = await client.ping();
            this.logger.log(`Redis connected (${pong})`);
            await this.warnIfRedisEvictionUnsafe(client);
        }
        catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            this.logger.error(`Redis not reachable: ${message}`);
            if (message.includes('NOAUTH')) {
                this.logger.error('Redis requires AUTH: set REDIS_URL (full redis:// or rediss:// URL including password). REST-only Upstash variables cannot drive BullMQ.');
            }
        }
        finally {
            client.disconnect();
        }
    }
    async warnIfRedisEvictionUnsafe(client) {
        try {
            const reply = (await client.call('CONFIG', 'GET', 'maxmemory-policy'));
            const flat = Array.isArray(reply) ? reply.map(String) : [];
            let policy = '';
            for (let i = 0; i + 1 < flat.length; i += 2) {
                if (flat[i] === 'maxmemory-policy')
                    policy = flat[i + 1];
            }
            if (!policy || policy === 'noeviction')
                return;
            this.logger.warn(`Redis maxmemory-policy="${policy}" — BullMQ needs "noeviction" or queues/jobs may not run. ` +
                `Redis Cloud / Elastic: open your database → Configuration / Advanced → set Eviction to noeviction, then restart this app.`);
        }
        catch {
        }
    }
};
exports.StartupConnectionsService = StartupConnectionsService;
exports.StartupConnectionsService = StartupConnectionsService = StartupConnectionsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectConnection)()),
    __metadata("design:paramtypes", [Function, config_1.ConfigService])
], StartupConnectionsService);
//# sourceMappingURL=startup-connections.service.js.map