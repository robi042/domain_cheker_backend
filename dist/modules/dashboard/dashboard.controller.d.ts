import type { JwtUser } from '../../common/decorators/current-user.decorator';
import { SubdomainsService } from '../subdomains/subdomains.service';
export declare class DashboardController {
    private readonly subdomains;
    constructor(subdomains: SubdomainsService);
    summary(user: JwtUser): Promise<{
        totalDomains: number;
        totalSubdomains: number;
        expiringSoon: number;
        expired: number;
        expiryTimeline: {
            expired: number;
            due0to7Days: number;
            due8to30Days: number;
            beyond30Days: number;
            noExpiryData: number;
        };
    }>;
}
