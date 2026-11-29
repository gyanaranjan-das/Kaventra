export interface ApiClientConfig {
    baseUrl: string;
    getWorkspaceId?: () => string | null;
    getOrganizationId?: () => string | null;
    getUserId?: () => string | null;
    getClientContactId?: () => string | null;
    getOperatorUserId?: () => string | null;
}
export interface ProblemDetails {
    type: string;
    title: string;
    status: number;
    detail: string;
    instance?: string;
    code?: string;
    correlationId?: string;
    timestamp?: string;
    invalidParams?: Array<{
        name: string;
        reason: string;
    }>;
    errors?: Record<string, string[]>;
}
export declare class KaventraApiError extends Error {
    readonly problem: ProblemDetails;
    constructor(problem: ProblemDetails);
}
export declare class KaventraClient {
    private baseUrl;
    private config;
    constructor(config: ApiClientConfig);
    private request;
    auth: {
        register: (dto: any) => Promise<any>;
        login: (dto: any) => Promise<any>;
        logout: () => Promise<any>;
        getSession: () => Promise<any>;
        getPasskeyRegisterOptions: (userId: string) => Promise<any>;
        verifyPasskeyRegistration: (userId: string, credential: any) => Promise<any>;
        getPasskeyLoginOptions: (email: string) => Promise<any>;
        verifyPasskeyLogin: (userId: string, assertionResponse?: any) => Promise<any>;
    };
    organizations: {
        list: () => Promise<any>;
        create: (dto: any) => Promise<any>;
        get: (orgId: string) => Promise<any>;
        getWorkspaces: () => Promise<any>;
        inviteMember: (orgId: string, dto: any) => Promise<any>;
    };
    authorization: {
        getRoles: () => Promise<any>;
        assignRole: (dto: any) => Promise<any>;
        evaluate: (dto: any) => Promise<any>;
    };
    projects: {
        list: () => Promise<any>;
        create: (dto: any) => Promise<any>;
        getBoard: (projectId: string) => Promise<any>;
        createTask: (projectId: string, dto: any) => Promise<any>;
        reorderTask: (taskId: string, dto: any) => Promise<any>;
    };
    collaboration: {
        getChannels: () => Promise<any>;
        createChannel: (dto: any) => Promise<any>;
        getMessages: (channelId: string) => Promise<any>;
        sendMessage: (channelId: string, content: string) => Promise<any>;
    };
    client: {
        validateInvite: (contactId: string) => Promise<any>;
        acceptInvite: (dto: any) => Promise<any>;
        inviteContact: (dto: any) => Promise<any>;
        getPortalProjects: () => Promise<any>;
        getDeliverable: (deliverableId: string) => Promise<any>;
        submitDeliverable: (dto: any) => Promise<any>;
        recordReviewDecision: (dto: any) => Promise<any>;
    };
    resources: {
        startTimer: (dto: {
            taskId?: string;
            description?: string;
        }) => Promise<any>;
        stopTimer: (timerId?: string) => Promise<any>;
        initUpload: (dto: {
            fileName: string;
            sizeBytes?: number;
            expectedSizeBytes?: number;
            mimeType?: string;
            folderId?: string;
        }) => Promise<any>;
        completeUpload: (dto: {
            fileName: string;
            fileKey: string;
            sizeBytes: number;
            mimeType?: string;
        }) => Promise<any>;
        listFiles: () => Promise<any>;
        getFile: (fileId: string) => Promise<any>;
        getDownloadUrl: (fileId: string) => Promise<any>;
        deleteFile: (fileId: string) => Promise<any>;
    };
    analytics: {
        getOverview: () => Promise<any>;
        getDashboards: () => Promise<any>;
        recordMetric: (dto: any) => Promise<any>;
    };
    integrations: {
        getDefinitions: () => Promise<any>;
        getConnections: () => Promise<any>;
        connect: (dto: any) => Promise<any>;
    };
    automation: {
        getRules: () => Promise<any>;
        createRule: (dto: any) => Promise<any>;
        toggleRule: (ruleId: string, isEnabled?: boolean) => Promise<any>;
        deleteRule: (ruleId: string) => Promise<any>;
        testTrigger: (dto: any) => Promise<any>;
    };
    billing: {
        getEntitlements: () => Promise<any>;
        createCheckout: (dto: any) => Promise<any>;
        getPortal: () => Promise<any>;
    };
    platform: {
        getMetrics: () => Promise<any>;
        getOrganizations: () => Promise<any>;
        getAuditLogs: () => Promise<any>;
        requestSupportGrant: (dto: any) => Promise<any>;
        revokeSupportGrant: (grantId: string, reason: string) => Promise<any>;
        triggerBackup: () => Promise<any>;
        getBackups: () => Promise<any>;
    };
    audit: {
        getRecords: (params?: {
            category?: string;
            limit?: number;
        }) => Promise<any>;
        getRecord: (id: string) => Promise<any>;
        getSecurityEvents: () => Promise<any>;
        getEventDeliveries: () => Promise<any>;
        createReplayRequest: (dto: any) => Promise<any>;
    };
}
export declare const createApiClient: (config: ApiClientConfig) => KaventraClient;
