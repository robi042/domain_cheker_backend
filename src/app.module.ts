import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { BullModule } from '@nestjs/bullmq';
import { ScheduleModule } from '@nestjs/schedule';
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
import { createRedisFromConfig } from './redis/redis-connection.factory';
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
      useFactory: (config: ConfigService) => ({
        connection: createRedisFromConfig(config, {
          maxRetriesPerRequest: null,
          enableReadyCheck: false,
        }),
      }),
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
