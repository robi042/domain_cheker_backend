import { Body, Controller, Get, Logger, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { JwtUser } from '../../common/decorators/current-user.decorator';
import { DomainsService } from './domains.service';
import { CreateDomainDto } from './dto/create-domain.dto';

@Controller('domains')
@UseGuards(JwtAuthGuard)
export class DomainsController {
  private readonly log = new Logger(DomainsController.name);

  constructor(private readonly domains: DomainsService) {}

  @Post()
  async create(@CurrentUser() user: JwtUser, @Body() dto: CreateDomainDto) {
    const domain = await this.domains.create(user.sub, dto);
    return {
      id: domain._id.toString(),
      name: domain.name,
      createdAt: domain.createdAt,
      discovery:
        'Discovery has been queued. Subdomain lists from Certificate Transparency are best-effort and may be incomplete.',
    };
  }

  @Get()
  list(@CurrentUser() user: JwtUser) {
    return this.domains.list(user.sub);
  }

  /** WHOIS + DNS + hosting geo snapshot (async refresh via POST …/refresh). */
  @Get(':id/intelligence')
  getIntelligence(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    return this.domains.getIntelligencePayload(id, user.sub);
  }

  @Post(':id/intelligence/refresh')
  refreshIntelligence(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    return this.domains.triggerIntelligenceRefresh(id, user.sub);
  }

  /** Manual re-scan (crt.sh). */
  @Post(':id/scan')
  triggerScan(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    this.log.log(`POST /domains/:id/scan domainId=${id} user=${user.sub}`);
    return this.domains.triggerDiscovery(id, user.sub);
  }
}
