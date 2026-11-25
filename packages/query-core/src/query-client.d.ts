import { QueryClient, QueryClientConfig } from '@tanstack/react-query';
/**
 * Default cache freshness policies (TVQ-FE-008 Section 7.1 & 7.2)
 */
export declare const CACHE_FRESHNESS: {
    ORGANIZATION_SETTINGS: number;
    WORKSPACE_INFO: number;
    PROJECT_DETAILS: number;
    TASK_LISTS: number;
    NOTIFICATIONS: number;
    CAPABILITIES: number;
    BILLING_INFO: number;
};
/**
 * Creates an isolated TanStack QueryClient instance for an application (TVQ-FE-008 Section 4.4)
 */
export declare function createQueryClient(customConfig?: QueryClientConfig): QueryClient;
//# sourceMappingURL=query-client.d.ts.map