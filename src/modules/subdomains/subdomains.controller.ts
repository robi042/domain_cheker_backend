import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { JwtUser } from '../../common/decorators/current-user.decorator';
import { AttackSurfaceService } from './attack-surface.service';
import { SubdomainsService } from './subdomains.service';
import { CreateSubdomainDto } from './dto/create-subdomain.dto';
import { UpdateSubdomainDto } from './dto/update-subdomain.dto';

@Controller('subdomains')
@UseGuards(JwtAuthGuard)
export class SubdomainsController {
  constructor(
    private readonly subdomains: SubdomainsService,
    private readonly attackSurface: AttackSurfaceService,
  ) {}

  /** Domain → hosts → IPs → HTTPS services (graph payload for UI). */
  @Get('attack-surface')
  attackSurfaceGraph(@CurrentUser() user: JwtUser, @Query('domainId') domainId: string) {
    if (!domainId?.trim()) {
      throw new BadRequestException('domainId is required');
    }
    return this.attackSurface.buildGraph(domainId.trim(), user.sub);
  }

  /** CT drift history: new vs removed hostnames between crt.sh polls (same domain). */
  @Get('changes')
  listChanges(
    @CurrentUser() user: JwtUser,
    @Query('domainId') domainId: string,
    @Query('limit') limit?: string,
  ) {
    if (!domainId?.trim()) {
      throw new BadRequestException('domainId is required');
    }
    const lim = limit ? parseInt(limit, 10) : 40;
    return this.subdomains.listChangeLogsForDomain(domainId, user.sub, lim);
  }

  @Get()
  list(@CurrentUser() user: JwtUser, @Query('domainId') domainId: string) {
    return this.subdomains.listForUser(domainId, user.sub);
  }

  @Post()
  create(@CurrentUser() user: JwtUser, @Body() dto: CreateSubdomainDto) {
    return this.subdomains.create(dto, user.sub);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string,
    @Body() dto: UpdateSubdomainDto,
  ) {
    return this.subdomains.update(id, dto, user.sub);
  }

  @Delete(':id')
  async remove(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    await this.subdomains.remove(id, user.sub);
    return { ok: true };
  }
}
