import { Injectable, Logger } from '@nestjs/common';
import type { MxRecord } from 'dns';
import * as dns from 'dns/promises';
import * as http from 'http';
import type { DomainIntelligenceSnapshot } from './domain-intelligence.types';

function fetchJsonHttp<T>(url: string, timeoutMs = 12000): Promise<T> {
  return new Promise((resolve, reject) => {
    const req = http.get(
      url,
      { headers: { Accept: 'application/json' }, timeout: timeoutMs },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (c: Buffer) => chunks.push(c));
        res.on('end', () => {
          try {
            const body = Buffer.concat(chunks).toString('utf8');
            resolve(JSON.parse(body) as T);
          } catch (e) {
            reject(e);
          }
        });
      },
    );
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy(new Error('timeout'));
    });
  });
}

function daysBetween(from: Date, to: Date): number {
  return Math.floor((to.getTime() - from.getTime()) / (24 * 60 * 60 * 1000));
}

function parseWhoisDate(raw: unknown): Date | undefined {
  if (typeof raw !== 'string' || !raw.trim()) return undefined;
  const d = new Date(raw.trim());
  return Number.isNaN(d.getTime()) ? undefined : d;
}

@Injectable()
export class DomainIntelligenceService {
  private readonly log = new Logger(DomainIntelligenceService.name);

  async collect(hostname: string): Promise<DomainIntelligenceSnapshot> {
    const root = hostname.trim().toLowerCase();
    const snapshot: DomainIntelligenceSnapshot = {
      fetchedAt: new Date().toISOString(),
      dns: {},
      whois: {},
      hosting: {},
    };

    const dnsPart = snapshot.dns!;
    try {
      const [a, aaaa, mx, txt, ns] = await Promise.all([
        dns.resolve4(root).catch(() => [] as string[]),
        dns.resolve6(root).catch(() => [] as string[]),
        dns.resolveMx(root).catch(() => [] as MxRecord[]),
        dns.resolveTxt(root).catch(() => [] as string[][]),
        dns.resolveNs(root).catch(() => [] as string[]),
      ]);
      dnsPart.a = a.length ? a : undefined;
      dnsPart.aaaa = aaaa.length ? aaaa : undefined;
      dnsPart.mx = mx.length
        ? [...mx]
            .sort((x, y) => x.priority - y.priority)
            .map((r) => ({ exchange: r.exchange, priority: r.priority }))
        : undefined;
      dnsPart.txt = txt.length
        ? txt.map((chunk) => chunk.join('')).filter(Boolean)
        : undefined;
      dnsPart.ns = ns.length ? ns.map((n) => n.toLowerCase()) : undefined;
    } catch (e) {
      dnsPart.error = e instanceof Error ? e.message : 'DNS lookup failed';
    }

    const ip =
      dnsPart.a?.[0] ??
      dnsPart.aaaa?.[0];
    if (ip) {
      try {
        const fields =
          'status,message,country,regionName,city,lat,lon,isp,query';
        const url = `http://ip-api.com/json/${encodeURIComponent(ip)}?fields=${fields}`;
        const geo = await fetchJsonHttp<{
          status?: string;
          message?: string;
          country?: string;
          regionName?: string;
          city?: string;
          lat?: number;
          lon?: number;
          isp?: string;
          query?: string;
        }>(url);
        if (geo.status === 'success') {
          snapshot.hosting = {
            ip: geo.query ?? ip,
            country: geo.country,
            region: geo.regionName,
            city: geo.city,
            isp: geo.isp,
            lat: geo.lat,
            lon: geo.lon,
          };
        } else {
          snapshot.hosting = {
            ip,
            error: geo.message ?? 'Geo lookup failed',
          };
        }
      } catch (e) {
        snapshot.hosting = {
          ip,
          error: e instanceof Error ? e.message : 'Geo lookup failed',
        };
      }
    }

    try {
      const whoiser = await import('whoiser');
      const raw = await whoiser.whoisDomain(root);
      const first = whoiser.firstResult(raw);
      const created =
        parseWhoisDate(first['Creation Date']) ??
        parseWhoisDate(first['Created Date']) ??
        parseWhoisDate(first['created']);
      const updated =
        parseWhoisDate(first['Updated Date']) ??
        parseWhoisDate(first['Last Updated Date']) ??
        parseWhoisDate(first['updated']);
      const expiry =
        parseWhoisDate(first['Registry Expiry Date']) ??
        parseWhoisDate(first['Registrar Registration Expiration Date']) ??
        parseWhoisDate(first['Expiry Date']) ??
        parseWhoisDate(first['expiry']);

      const registrar =
        typeof first['Registrar'] === 'string'
          ? first['Registrar']
          : typeof first['registrar'] === 'string'
            ? first['registrar']
            : undefined;
      const registryDomainId =
        typeof first['Registry Domain ID'] === 'string'
          ? first['Registry Domain ID']
          : typeof first['domain_id'] === 'string'
            ? first.domain_id
            : undefined;

      let status: string[] | undefined;
      const statusRaw = first['Domain Status'] ?? first['status'];
      if (Array.isArray(statusRaw)) {
        status = statusRaw.map(String);
      } else if (typeof statusRaw === 'string') {
        status = statusRaw.split(/\s+/).filter(Boolean);
      }

      const now = new Date();
      snapshot.whois = {
        registrar,
        registryDomainId,
        createdDate: created?.toISOString(),
        updatedDate: updated?.toISOString(),
        expiryDate: expiry?.toISOString(),
        domainAgeDays: created ? Math.max(0, daysBetween(created, now)) : undefined,
        status,
      };
    } catch (e) {
      snapshot.whois = {
        error: e instanceof Error ? e.message : 'WHOIS lookup failed',
      };
    }

    return snapshot;
  }
}
