export declare class DiscoveryService {
    private readonly log;
    fetchSubdomainsFromCrtSh(domain: string): Promise<string[]>;
    private normalizeHostname;
}
