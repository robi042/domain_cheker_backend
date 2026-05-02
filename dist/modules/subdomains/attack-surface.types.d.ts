export type AttackSurfaceNodeKind = 'domain' | 'subdomain' | 'ip' | 'service';
export type AttackSurfaceNodeDto = {
    id: string;
    kind: AttackSurfaceNodeKind;
    label: string;
    subtitle?: string;
};
export type AttackSurfaceEdgeDto = {
    source: string;
    target: string;
};
export type AttackSurfaceGraphDto = {
    domainId: string;
    domainName: string;
    nodes: AttackSurfaceNodeDto[];
    edges: AttackSurfaceEdgeDto[];
};
