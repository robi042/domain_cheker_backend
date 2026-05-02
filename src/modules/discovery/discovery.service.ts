import { Injectable, Logger } from '@nestjs/common';

type CrtShRow = { name_value?: string };

/**
 * Fetches hostnames from crt.sh (Certificate Transparency).
 * Results are best-effort and may be incomplete — do not promise full coverage.
 */
@Injectable()
export class DiscoveryService {
  private readonly log = new Logger(DiscoveryService.name);

  async fetchSubdomainsFromCrtSh(domain: string): Promise<string[]> {
    const q = encodeURIComponent(`%.${domain.trim().toLowerCase()}`);
    const url = `https://crt.sh/?q=${q}&output=json`;

    let rows: CrtShRow[];
    try {
      const res = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(60_000),
      });
      if (!res.ok) {
        this.log.warn(`crt.sh HTTP ${res.status} for ${domain}`);
        return [];
      }
      rows = (await res.json()) as CrtShRow[];
    } catch (e) {
      this.log.warn(`crt.sh fetch failed: ${e instanceof Error ? e.message : e}`);
      return [];
    }

    const seen = new Set<string>();
    const out: string[] = [];

    for (const row of rows) {
      const raw = row.name_value;
      if (!raw || typeof raw !== 'string') {
        continue;
      }
      for (const part of raw.split('\n')) {
        const name = this.normalizeHostname(part, domain);
        if (name && !seen.has(name)) {
          seen.add(name);
          out.push(name);
        }
      }
    }

    return out.sort();
  }

  private normalizeHostname(raw: string, rootDomain: string): string | null {
    const s = raw
      .trim()
      .toLowerCase()
      .replace(/^\*\./, '')
      .replace(/\.$/, '');
    if (!s || s.includes(' ')) {
      return null;
    }
    const root = rootDomain.trim().toLowerCase();
    if (s === root || s.endsWith(`.${root}`)) {
      return s;
    }
    return null;
  }
}
