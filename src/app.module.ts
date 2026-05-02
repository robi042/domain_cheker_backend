import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { BullModule } from '@nestjs/bullmq';
import { ScheduleModule } from '@nestjs/schedule';
import Redis from 'ioredis';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { DomainsModule } from './modules/domains/domains.module';
import { SubdomainsModule } from './modules/subdomains/subdomains.module';
import { SslModule } from './modules/ssl/ssl.module';
import { DiscoveryModule } from './modules/discovery/discovery.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { JobsModule } from './jobs/jobs.module';
import { QueuesModule } from './queues/queues.module';
import { HealthController } from './health.controller';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { UpstashRedisModule } from './redis/upstash-redis.module';
import { StartupConnectionsService } from './startup-connections.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow<string>('MONGODB_URI'),
      }),
      inject: [ConfigService],
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => {
        const redisUrl = config.get<string>('REDIS_URL')?.trim();
        if (redisUrl) {
          return {
            connection: new Redis(redisUrl, {
              maxRetriesPerRequest: null,
              enableReadyCheck: false,
            }),
          };
        }
        return {
          connection: {
            host: config.get<string>('REDIS_HOST', '127.0.0.1'),
            port: +config.get<string>('REDIS_PORT', '6379'),
            password: config.get<string>('REDIS_PASSWORD') || undefined,
            maxRetriesPerRequest: null,
          },
        };
      },
      inject: [ConfigService],
    }),
    UpstashRedisModule,
    QueuesModule,
    ScheduleModule.forRoot(),
    UsersModule,
    AuthModule,
    DomainsModule,
    SubdomainsModule,
    DiscoveryModule,
    SslModule,
    NotificationsModule,
    DashboardModule,
    JobsModule,
  ],
  controllers: [HealthController],
  providers: [StartupConnectionsService],
})
export class AppModule {}
