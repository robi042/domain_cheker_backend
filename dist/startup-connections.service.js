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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var StartupConnectionsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.StartupConnectionsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const mongoose_1 = require("@nestjs/mongoose");
const ioredis_1 = __importDefault(require("ioredis"));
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
        const redisUrl = this.config.get('REDIS_URL')?.trim();
        const client = redisUrl
            ? new ioredis_1.default(redisUrl, {
                maxRetriesPerRequest: 2,
                connectTimeout: 10_000,
            })
            : new ioredis_1.default({
                host: this.config.get('REDIS_HOST', '127.0.0.1'),
                port: +this.config.get('REDIS_PORT', '6379'),
                password: this.config.get('REDIS_PASSWORD') || undefined,
                maxRetriesPerRequest: 2,
                connectTimeout: 10_000,
            });
        try {
            const pong = await client.ping();
            this.logger.log(`Redis connected (${pong})`);
        }
        catch (err) {
            this.logger.error(`Redis not reachable: ${err instanceof Error ? err.message : err}`);
        }
        finally {
            client.disconnect();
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