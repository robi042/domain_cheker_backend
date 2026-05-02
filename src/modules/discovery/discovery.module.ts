import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Domain, DomainSchema } from '../domains/schemas/domain.schema';
import { SubdomainsModule } from '../subdomains/subdomains.module';
import { DiscoveryRunnerService } from './discovery-runner.service';
import { DiscoveryService } from './discovery.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Domain.name, schema: DomainSchema }]),
    SubdomainsModule,
  ],
  providers: [DiscoveryService, DiscoveryRunnerService],
  exports: [DiscoveryService, DiscoveryRunnerService],
})
export class DiscoveryModule {}
