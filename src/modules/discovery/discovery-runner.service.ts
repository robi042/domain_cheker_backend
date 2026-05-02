import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Domain, DomainDocument } from '../domains/schemas/domain.schema';
import { SubdomainsService } from '../subdomains/subdomains.service';
import { DiscoveryService } from './discovery.service';

/** Shared crt.sh → subdomain sync used by Bull worker and optional in-process runs. */
@Injectable()
export class DiscoveryRunnerService {
  private readonly log = new Logger(DiscoveryRunnerService.name);

  constructor(
    @InjectModel(Domain.name) private readonly domainModel: Model<DomainDocument>,
    private readonly discovery: DiscoveryService,
    private readonly subdomains: SubdomainsService,
  ) {}

  async runForDomainId(domainId: string): Promise<void> {
    if (!Types.ObjectId.isValid(domainId)) {
      this.log.warn(`Invalid domain id ${domainId}`);
      return;
    }

    const domain = await this.domainModel.findById(domainId).exec();
    if (!domain) {
      this.log.warn(`Domain ${domainId} not found`);
      return;
    }

    const names = await this.discovery.fetchSubdomainsFromCrtSh(domain.name);
    const { insertedRows, addedHosts, removedHosts } =
      await this.subdomains.syncDiscoveryFromCrtSh(
        domain._id as Types.ObjectId,
        names,
      );
    this.log.log(
      `Discovery for ${domain.name}: ${names.length} CT names, ${insertedRows} new rows, ` +
        `Δ +${addedHosts.length} / −${removedHosts.length}`,
    );
  }
}
