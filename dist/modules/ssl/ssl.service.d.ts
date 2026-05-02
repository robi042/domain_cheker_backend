export type SslCertificateDetails = {
    sslExpireAt: Date | null;
    sslIssuedAt: Date | null;
    sslIssuer: string | null;
    cipherName?: string | null;
    tlsProtocol?: string | null;
    peerIp?: string | null;
    error?: string;
};
export declare class SslService {
    private readonly log;
    getCertificateDetails(hostname: string): Promise<SslCertificateDetails>;
    getCertificateExpiry(hostname: string): Promise<Pick<SslCertificateDetails, 'sslExpireAt' | 'error'>>;
}
