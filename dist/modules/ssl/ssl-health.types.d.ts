export type SslHealthRiskKey = 'low' | 'medium' | 'high' | 'critical';
export type SslHealthBreakdown = {
    score: number;
    statusLabel: string;
    statusKey: SslHealthRiskKey;
    components: {
        expiry: {
            points: number;
            max: number;
            daysLeft?: number;
        };
        cipher: {
            points: number;
            max: number;
            weakCipherDetected: boolean;
            cipherName?: string | null;
            tlsProtocol?: string | null;
        };
        redirect: {
            points: number;
            max: number;
            httpRedirectsToHttps: boolean | null;
            note?: string;
        };
        hsts: {
            points: number;
            max: number;
            enabled: boolean | null;
        };
    };
};
