"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CACHE_FRESHNESS = void 0;
exports.createQueryClient = createQueryClient;
const react_query_1 = require("@tanstack/react-query");
/**
 * Default cache freshness policies (TVQ-FE-008 Section 7.1 & 7.2)
 */
exports.CACHE_FRESHNESS = {
    ORGANIZATION_SETTINGS: 5 * 60 * 1000, // 5 minutes
    WORKSPACE_INFO: 3 * 60 * 1000, // 3 minutes
    PROJECT_DETAILS: 60 * 1000, // 1 minute
    TASK_LISTS: 30 * 1000, // 30 seconds
    NOTIFICATIONS: 15 * 1000, // 15 seconds
    CAPABILITIES: 60 * 1000, // 1 minute
    BILLING_INFO: 5 * 60 * 1000, // 5 minutes
};
/**
 * Creates an isolated TanStack QueryClient instance for an application (TVQ-FE-008 Section 4.4)
 */
function createQueryClient(customConfig) {
    return new react_query_1.QueryClient({
        defaultOptions: {
            queries: {
                staleTime: 30 * 1000, // 30s default freshness
                gcTime: 10 * 60 * 1000, // 10m garbage collection time
                refetchOnWindowFocus: true,
                refetchOnReconnect: true,
                retry: (failureCount, error) => {
                    // Do not retry authorization denials or not found
                    const status = error?.status || error?.statusCode;
                    if (status === 401 || status === 403 || status === 404)
                        return false;
                    return failureCount < 2;
                },
            },
            mutations: {
                retry: false,
            },
            ...customConfig?.defaultOptions,
        },
        ...customConfig,
    });
}
//# sourceMappingURL=query-client.js.map