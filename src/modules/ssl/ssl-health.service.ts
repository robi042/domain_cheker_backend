import { Injectable, Logger } from '@nestjs/common';
import type { SslHealthBreakdown, SslHealthRiskKey } from './ssl-health.types';

const W_EXPIRY = 40;
const W_CIPHER = 25;
const W_REDIRECT = 20;
const W_HSTS = 15;

export type TlsSnapshot = {
  sslExpireAt: Date | null;
  /** True when the TLS certificate handshake/read failed or cert missing. */
  tlsError?: boolean;
  cipherName?: string | null;
  tlsProtocol?: string | null;
};

@Injectable()
export class SslHealthService {
  private readonly log = new Logger(SslHealthService.name);

  async evaluate(hostname: string, tls: TlsSnapshot): Promise<SslHealthBreakdown> {
    const host = hostname.trim().toLowerCase();
    const expiryPts = this.scoreExpiry(tls.sslExpireAt, tls.tlsError === true);
    const { points: cipherPts, weak, cipherName, tlsProtocol } = this.scoreCipher(
      tls.cipherName,
      tls.tlsProtocol,
    );

    const [redirectResult, hstsResult] = await Promise.all([
      this.checkHttpToHttps(host),
      this.checkHsts(host),
    ]);

    const score = Math.min(
      100,
      Math.max(0, Math.round(expiryPts + cipherPts + redirectResult.points + hstsResult.points)),
    );

    const statusKey = this.riskKey(score);
    const statusLabel = this.riskLabel(score);

    const daysLeft =
      tls.sslExpireAt != null
        ? Math.ceil((tls.sslExpireAt.getTime() - Date.now()) / 86_400_000)
        : undefined;

    return {
      score,
      statusLabel,
      statusKey,
      components: {
        expiry: { points: Math.round(expiryPts * 10) / 10, max: W_EXPIRY, daysLeft },
        cipher: {
          points: Math.round(cipherPts * 10) / 10,
          max: W_CIPHER,
          weakCipherDetected: weak,
          cipherName: cipherName ?? tls.cipherName,
          tlsProtocol: tlsProtocol ?? tls.tlsProtocol,
        },
        redirect: {
          points: Math.round(redirectResult.points * 10) / 10,
          max: W_REDIRECT,
          httpRedirectsToHttps: redirectResult.redirects,
          note: redirectResult.note,
        },
        hsts: {
          points: Math.round(hstsResult.points * 10) / 10,
          max: W_HSTS,
          enabled: hstsResult.enabled,
        },
      },
    };
  }

  private scoreExpiry(expiry: Date | null, tlsFailed: boolean): number {
    if (tlsFailed || !expiry) {
      return 0;
    }
    const days = Math.ceil((expiry.getTime() - Date.now()) / 86_400_000);
    if (days < 0) {
      return 0;
    }
    if (days <= 7) {
      return W_EXPIRY * 0.22;
    }
    if (days <= 30) {
      return W_EXPIRY * 0.48;
    }
    if (days <= 90) {
      return W_EXPIRY * 0.78;
    }
    return W_EXPIRY;
  }

  private scoreCipher(
    cipherName: string | null | undefined,
    protocol: string | null | undefined,
  ): { points: number; weak: boolean; cipherName?: string | null; tlsProtocol?: string | null } {
    const proto = protocol ?? undefined;
    if (!cipherName) {
      return {
        points: W_CIPHER * 0.32,
        weak: true,
        cipherName,
        tlsProtocol: proto,
      };
    }
    const u = cipherName.toUpperCase();
    const weakTokens = ['RC4', 'DES', 'MD5', 'NULL', 'EXPORT', 'ANON'];
    if (weakTokens.some((t) => u.includes(t))) {
      return { points: 0, weak: true, cipherName, tlsProtocol: proto };
    }
    if (proto === 'TLSv1' || proto === 'TLSv1.1') {
      return {
        points: W_CIPHER * 0.38,
        weak: true,
        cipherName,
        tlsProtocol: proto,
      };
    }
    return { points: W_CIPHER, weak: false, cipherName, tlsProtocol: proto };
  }

  private async checkHttpToHttps(
    host: string,
  ): Promise<{ points: number; redirects: boolean | null; note?: string }> {
    try {
      const r = await fetch(`http://${host}/`, {
        redirect: 'follow',
        signal: AbortSignal.timeout(12_000),
        headers: { 'User-Agent': 'SSLMonitor/1.0 (health; +https://localhost)' },
      });
      const final = r.url;
      const toHttps = final.startsWith('https://');
      return {
        points: toHttps ? W_REDIRECT : W_REDIRECT * 0.12,
        redirects: toHttps,
        note: toHttps ? undefined : 'HTTP did not end on HTTPS',
      };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      this.log.debug(`HTTP redirect check skipped for ${host}: ${msg}`);
      return {
        points: W_REDIRECT * 0.55,
        redirects: null,
        note: 'HTTP unavailable or timed out — neutral credit',
      };
    }
  }

  private async checkHsts(host: string): Promise<{ points: number; enabled: boolean | null }> {
    try {
      let r = await fetch(`https://${host}/`, {
        method: 'HEAD',
        redirect: 'manual',
        signal: AbortSignal.timeout(12_000),
        headers: { 'User-Agent': 'SSLMonitor/1.0 (health; +https://localhost)' },
      });

      let hsts = r.headers.get('strict-transport-security');
      if (!hsts && (r.status === 405 || r.status >= 500 || r.status === 403)) {
        r = await fetch(`https://${host}/`, {
          method: 'GET',
          redirect: 'follow',
          signal: AbortSignal.timeout(12_000),
          headers: { 'User-Agent': 'SSLMonitor/1.0 (health; +https://localhost)' },
        });
        hsts = r.headers.get('strict-transport-security');
      } else if (!hsts && r.status >= 300 && r.status < 400) {
        r = await fetch(`https://${host}/`, {
          method: 'GET',
          redirect: 'follow',
          signal: AbortSignal.timeout(12_000),
          headers: { 'User-Agent': 'SSLMonitor/1.0 (health; +https://localhost)' },
        });
        hsts = r.headers.get('strict-transport-security');
      }

      const present = Boolean(hsts?.trim());
      return { points: present ? W_HSTS : 0, enabled: present };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      this.log.debug(`HSTS check failed for ${host}: ${msg}`);
      return { points: 0, enabled: null };
    }
  }

  private riskKey(score: number): SslHealthRiskKey {
    if (score >= 80) {
      return 'low';
    }
    if (score >= 60) {
      return 'medium';
    }
    if (score >= 40) {
      return 'high';
    }
    return 'critical';
  }

  private riskLabel(score: number): string {
    if (score >= 80) {
      return 'Low Risk';
    }
    if (score >= 60) {
      return 'Medium Risk';
    }
    if (score >= 40) {
      return 'High Risk';
    }
    return 'Critical';
  }
}
