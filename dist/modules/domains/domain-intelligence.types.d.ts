export type DomainIntelligenceSnapshot = {
    fetchedAt?: string;
    whois?: {
        registrar?: string;
        registryDomainId?: string;
        domainAgeDays?: number;
        createdDate?: string;
        updatedDate?: string;
        expiryDate?: string;
        status?: string[];
        error?: string;
    };
    dns?: {
        a?: string[];
        aaaa?: string[];
        mx?: Array<{
            exchange: string;
            priority: number;
        }>;
        txt?: string[];
        ns?: string[];
        error?: string;
    };
    hosting?: {
        ip?: string;
        country?: string;
        region?: string;
        city?: string;
        isp?: string;
        lat?: number;
        lon?: number;
        error?: string;
    };
};
