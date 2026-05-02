import type { DomainIntelligenceSnapshot } from './domain-intelligence.types';
export declare class DomainIntelligenceService {
    private readonly log;
    collect(hostname: string): Promise<DomainIntelligenceSnapshot>;
}
