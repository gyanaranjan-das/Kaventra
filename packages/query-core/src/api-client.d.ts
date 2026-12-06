export interface ApiClientConfig {
    baseUrl: string;
    getWorkspaceId?: () => string | undefined;
    getOrganizationId?: () => string | undefined;
}
export declare class NormalizedApiError extends Error {
    status: number;
    code: string;
    correlationId?: string;
    constructor(message: string, status: number, code?: string, correlationId?: string);
}
export declare function createTavryqoApiClient(config: ApiClientConfig): {
    request: <T>(path: string, init?: RequestInit & {
        params?: Record<string, string | number | boolean | undefined>;
    }) => Promise<T>;
    auth: {
        session: () => Promise<{
            authenticated: boolean;
            user?: any;
        }>;
        refresh: () => Promise<{
            refreshed: boolean;
            expiresAt: string;
        }>;
    };
    projects: {
        list: (params?: {
            workspaceId?: string;
            page?: number;
            limit?: number;
        }) => Promise<any[]>;
    };
    analytics: {
        intelligence: (role?: string) => Promise<any>;
        aiQuery: (question: string) => Promise<any>;
    };
    automation: {
        listRules: () => Promise<any[]>;
        aiDraft: (prompt: string) => Promise<any>;
    };
    platform: {
        securityPosture: () => Promise<any>;
        featureFlags: () => Promise<any[]>;
    };
};
//# sourceMappingURL=api-client.d.ts.map