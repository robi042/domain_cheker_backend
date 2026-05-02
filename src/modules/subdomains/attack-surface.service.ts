import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import type { SslHealthBreakdown } from '../ssl/ssl-health.types';
import { Domain, DomainDocument } from '../domains/schemas/domain.schema';
import { Subdomain, SubdomainDocument } from './schemas/subdomain.schema';
import type {
  AttackSurfaceEdgeDto,
  AttackSurfaceGraphDto,
  AttackSurfaceNodeDto,
} from './attack-surface.types';

function slugIp(ip: string): string {
  return ip.replace(/[^a-zA-Z0-9.:_-]/g, '_');
}

@Injectable()
export class AttackSurfaceService {
  constructor(
    @InjectModel(Domain.name) private readonly domainModel: Model<DomainDocument>,
    @InjectModel(Subdomain.name) private readonly subModel: Model<SubdomainDocument>,
  ) {}

  async buildGraph(domainId: string, userId: string): Promise<AttackSurfaceGraphDto> {
    if (!Types.ObjectId.isValid(domainId)) {
      throw new NotFoundException('Domain not found');
    }
    const domain = await this.domainModel.findById(domainId).exec();
    if (!domain || domain.userId.toString() !== userId) {
      throw new NotFoundException('Domain not found');
    }

    const nodes: AttackSurfaceNodeDto[] = [];
    const edges: AttackSurfaceEdgeDto[] = [];
    const seenNodeIds = new Set<string>();

    const pushNode = (n: AttackSurfaceNodeDto) => {
      if (seenNodeIds.has(n.id)) return;
      seenNodeIds.add(n.id);
      nodes.push(n);
    };

    const domNodeId = `d:${domain._id}`;
    pushNode({
      id: domNodeId,
      kind: 'domain',
      label: domain.name,
      subtitle: 'Monitored root',
    });

    const intel = domain.intelligence as Record<string, unknown> | undefined;
    const dnsBlock = intel?.dns as { a?: string[] } | undefined;
    const apexAs = Array.isArray(dnsBlock?.a) ? dnsBlock!.a!.filter(Boolean) : [];

    for (const rawIp of apexAs) {
      const ip = String(rawIp).trim();
      if (!ip) continue;
      const ipId = `ip:${slugIp(ip)}`;
      pushNode({
        id: ipId,
        kind: 'ip',
        label: ip,
        subtitle: 'Apex · public DNS (profiling)',
      });
      edges.push({ source: domNodeId, target: ipId });
    }

    const subs = await this.subModel
      .find({ domainId: new Types.ObjectId(domainId) })
      .sort({ name: 1 })
      .exec();

    for (const sub of subs) {
      const sid = `s:${sub._id}`;
      pushNode({
        id: sid,
        kind: 'subdomain',
        label: sub.name,
        subtitle: sub.source === 'manual' ? 'Manual host' : 'CT discovery',
      });
      edges.push({ source: domNodeId, target: sid });

      const bd = sub.sslHealthBreakdown as SslHealthBreakdown | undefined;
      const tls = bd?.components?.cipher?.tlsProtocol ?? undefined;
      const ciph = bd?.components?.cipher?.cipherName ?? undefined;
      let svcSubtitle = [tls, ciph].filter(Boolean).join(' · ');
      if (!svcSubtitle) {
        svcSubtitle = sub.lastCheckedAt ? 'HTTPS endpoint' : 'Run SSL check for TLS details';
      }

      const svcId = `svc:${sub._id}`;
      pushNode({
        id: svcId,
        kind: 'service',
        label: 'HTTPS :443',
        subtitle: svcSubtitle,
      });

      const peerIp = sub.lastTlsPeerIp?.trim();
      if (peerIp) {
        const ipId = `ip:${slugIp(peerIp)}`;
        pushNode({
          id: ipId,
          kind: 'ip',
          label: peerIp,
          subtitle: 'TLS peer (last check)',
        });
        edges.push({ source: sid, target: ipId });
        edges.push({ source: ipId, target: svcId });
      } else {
        edges.push({ source: sid, target: svcId });
      }
    }

    return {
      domainId: domain._id.toString(),
      domainName: domain.name,
      nodes,
      edges,
    };
  }
}
