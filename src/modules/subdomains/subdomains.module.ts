import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Domain, DomainSchema } from '../domains/schemas/domain.schema';
import { Subdomain, SubdomainSchema } from './schemas/subdomain.schema';
import {
  SubdomainChangeLog,
  SubdomainChangeLogSchema,
} from './schemas/subdomain-change-log.schema';
import { AttackSurfaceService } from './attack-surface.service';
import { SubdomainsController } from './subdomains.controller';
import { SubdomainsService } from './subdomains.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Subdomain.name, schema: SubdomainSchema },
      { name: Domain.name, schema: DomainSchema },
      { name: SubdomainChangeLog.name, schema: SubdomainChangeLogSchema },
    ]),
  ],
  controllers: [SubdomainsController],
  providers: [SubdomainsService, AttackSurfaceService],
  exports: [SubdomainsService, AttackSurfaceService],
})
export class SubdomainsModule {}
