import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { JwtUser } from '../../common/decorators/current-user.decorator';
import { SubdomainsService } from '../subdomains/subdomains.service';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private readonly subdomains: SubdomainsService) {}

  @Get('summary')
  summary(@CurrentUser() user: JwtUser) {
    return this.subdomains.dashboardStats(user.sub);
  }
}
