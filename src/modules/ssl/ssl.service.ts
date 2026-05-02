import { Injectable, Logger } from '@nestjs/common';
import * as tls from 'tls';

export type SslCertificateDetails = {
  sslExpireAt: Date | null;
  sslIssuedAt: Date | null;
  sslIssuer: string | null;
  /** Negotiated cipher (for health scoring). */
  cipherName?: string | null;
  /** e.g. TLSv1.3 */
  tlsProtocol?: string | null;
  /** TCP peer after TLS connect (IPv4 or IPv6); IPv4-mapped IPv6 normalized. */
  peerIp?: string | null;
  error?: string;
};

function normalizePeerIp(socket: tls.TLSSocket): string | null {
  const raw = socket.remoteAddress;
  if (!raw) return null;
  const v = raw.replace(/^::ffff:/i, '').trim();
  return v || null;
}

function formatIssuer(
  issuer: tls.PeerCertificate['issuer'] | string | undefined,
): string | null {
  if (issuer == null) {
    return null;
  }
  if (typeof issuer === 'string') {
    const s = issuer.trim();
    return s || null;
  }
  const parts: string[] = [];
  const order = ['CN', 'O', 'OU', 'C', 'ST', 'L'];
  for (const k of order) {
    const v = issuer[k as keyof typeof issuer];
    if (typeof v === 'string' && v.trim()) {
      parts.push(`${k}=${v.trim()}`);
    }
  }
  for (const [k, v] of Object.entries(issuer)) {
    if (order.includes(k)) {
      continue;
    }
    if (typeof v === 'string' && v.trim()) {
      parts.push(`${k}=${v.trim()}`);
    }
  }
  return parts.length ? parts.join(', ') : null;
}

@Injectable()
export class SslService {
  private readonly log = new Logger(SslService.name);

  /** Reads leaf certificate over TLS (same handshake as expiry): valid_to, valid_from, issuer. */
  async getCertificateDetails(hostname: string): Promise<SslCertificateDetails> {
    const host = hostname.trim().toLowerCase();
    return new Promise((resolve) => {
      const socket = tls.connect(
        443,
        host,
        { servername: host, rejectUnauthorized: false },
        () => {
          try {
            const peerIp = normalizePeerIp(socket);
            const cert = socket.getPeerCertificate(false);
            const cipherObj = socket.getCipher();
            const cipherName = cipherObj
              ? cipherObj.standardName || cipherObj.name || null
              : null;
            const tlsProtocol =
              typeof socket.getProtocol === 'function' ? socket.getProtocol() : null;
            socket.end();
            if (!cert?.valid_to) {
              resolve({
                sslExpireAt: null,
                sslIssuedAt: cert?.valid_from ? new Date(cert.valid_from) : null,
                sslIssuer: formatIssuer(cert?.issuer),
                cipherName,
                tlsProtocol,
                peerIp,
                error: !cert || Object.keys(cert).length === 0 ? 'No certificate' : 'No valid_to on certificate',
              });
              return;
            }

            resolve({
              sslExpireAt: new Date(cert.valid_to),
              sslIssuedAt: cert.valid_from ? new Date(cert.valid_from) : null,
              sslIssuer: formatIssuer(cert.issuer),
              cipherName,
              tlsProtocol,
              peerIp,
            });
          } catch (e) {
            resolve({
              sslExpireAt: null,
              sslIssuedAt: null,
              sslIssuer: null,
              peerIp: normalizePeerIp(socket),
              error: e instanceof Error ? e.message : 'Cert parse error',
            });
          }
        },
      );

      socket.on('error', (err) => {
        const peerIp = normalizePeerIp(socket);
        socket.destroy();
        this.log.warn(`TLS error for ${host}: ${err.message}`);
        resolve({
          sslExpireAt: null,
          sslIssuedAt: null,
          sslIssuer: null,
          peerIp,
          error: err.message,
        });
      });

      socket.setTimeout(15_000, () => {
        const peerIp = normalizePeerIp(socket);
        socket.destroy();
        resolve({
          sslExpireAt: null,
          sslIssuedAt: null,
          sslIssuer: null,
          peerIp,
          error: 'TLS timeout',
        });
      });
    });
  }

  /** @deprecated Use getCertificateDetails — kept for any external callers */
  async getCertificateExpiry(hostname: string): Promise<Pick<SslCertificateDetails, 'sslExpireAt' | 'error'>> {
    const r = await this.getCertificateDetails(hostname);
    return { sslExpireAt: r.sslExpireAt, error: r.error };
  }
}
