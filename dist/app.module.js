"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const mongoose_1 = require("@nestjs/mongoose");
const bullmq_1 = require("@nestjs/bullmq");
const schedule_1 = require("@nestjs/schedule");
const ioredis_1 = __importDefault(require("ioredis"));
const auth_module_1 = require("./modules/auth/auth.module");
const users_module_1 = require("./modules/users/users.module");
const domains_module_1 = require("./modules/domains/domains.module");
const subdomains_module_1 = require("./modules/subdomains/subdomains.module");
const ssl_module_1 = require("./modules/ssl/ssl.module");
const discovery_module_1 = require("./modules/discovery/discovery.module");
const notifications_module_1 = require("./modules/notifications/notifications.module");
const jobs_module_1 = require("./jobs/jobs.module");
const queues_module_1 = require("./queues/queues.module");
const health_controller_1 = require("./health.controller");
const dashboard_module_1 = require("./modules/dashboard/dashboard.module");
const upstash_redis_module_1 = require("./redis/upstash-redis.module");
const startup_connections_service_1 = require("./startup-connections.service");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            mongoose_1.MongooseModule.forRootAsync({
                imports: [config_1.ConfigModule],
                useFactory: (config) => ({
                    uri: config.getOrThrow('MONGODB_URI'),
                }),
                inject: [config_1.ConfigService],
            }),
            bullmq_1.BullModule.forRootAsync({
                imports: [config_1.ConfigModule],
                useFactory: (config) => {
                    const redisUrl = config.get('REDIS_URL')?.trim();
                    if (redisUrl) {
                        return {
                            connection: new ioredis_1.default(redisUrl, {
                                maxRetriesPerRequest: null,
                                enableReadyCheck: false,
                            }),
                        };
                    }
                    return {
                        connection: {
                            host: config.get('REDIS_HOST', '127.0.0.1'),
                            port: +config.get('REDIS_PORT', '6379'),
                            password: config.get('REDIS_PASSWORD') || undefined,
                            maxRetriesPerRequest: null,
                        },
                    };
                },
                inject: [config_1.ConfigService],
            }),
            upstash_redis_module_1.UpstashRedisModule,
            queues_module_1.QueuesModule,
            schedule_1.ScheduleModule.forRoot(),
            users_module_1.UsersModule,
            auth_module_1.AuthModule,
            domains_module_1.DomainsModule,
            subdomains_module_1.SubdomainsModule,
            discovery_module_1.DiscoveryModule,
            ssl_module_1.SslModule,
            notifications_module_1.NotificationsModule,
            dashboard_module_1.DashboardModule,
            jobs_module_1.JobsModule,
        ],
        controllers: [health_controller_1.HealthController],
        providers: [startup_connections_service_1.StartupConnectionsService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map