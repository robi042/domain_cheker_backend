import type { SslHealthBreakdown } from './ssl-health.types';
export type TlsSnapshot = {
    sslExpireAt: Date | null;
    tlsError?: boolean;
    cipherName?: string | null;
    tlsProtocol?: string | null;
};
export declare class SslHealthService {
    private readonly log;
    evaluate(hostname: string, tls: TlsSnapshot): Promise<SslHealthBreakdown>;
    private scoreExpiry;
    private scoreCipher;
    private checkHttpToHttps;
    private checkHsts;
    private riskKey;
    private riskLabel;
}
