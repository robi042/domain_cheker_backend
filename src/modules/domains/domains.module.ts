import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DiscoveryModule } from '../discovery/discovery.module';
import { Domain, DomainSchema } from './schemas/domain.schema';
import { DomainsController } from './domains.controller';
import { DomainsService } from './domains.service';
import { DomainIntelligenceService } from './domain-intelligence.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Domain.name, schema: DomainSchema }]),
    DiscoveryModule,
  ],
  controllers: [DomainsController],
  providers: [DomainsService, DomainIntelligenceService],
  exports: [DomainsService, DomainIntelligenceService],
})
export class DomainsModule {}
