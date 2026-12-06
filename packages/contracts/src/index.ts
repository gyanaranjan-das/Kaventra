import { z } from 'zod';

// ============================================================================
// 1. STANDARD PAGINATION & ERROR ENVELOPES
// ============================================================================

export const PaginationQuerySchema = z.object({
  limit: z.coerce.number().min(1).max(100).default(20),
  cursor: z.string().optional(),
  direction: z.enum(['forward', 'backward']).default('forward'),
});
export type PaginationQueryDto = z.infer<typeof PaginationQuerySchema>;

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    limit: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
    nextCursor: string | null;
    previousCursor: string | null;
    totalRecords: number;
  };
}

export const ProblemDetailsSchema = z.object({
  type: z.string().url(),
  title: z.string(),
  status: z.number().int().min(400).max(599),
  detail: z.string(),
  instance: z.string(),
  code: z.string(),
  correlationId: z.string().uuid(),
  timestamp: z.string().datetime(),
  invalidParams: z.array(z.object({
    name: z.string(),
    reason: z.string(),
  })).optional(),
});
export type ProblemDetailsDto = z.infer<typeof ProblemDetailsSchema>;

// ============================================================================
// 2. IDENTITY & AUTHENTICATION SCHEMAS
// ============================================================================

export const RegisterUserSchema = z.object({
  email: z.string().email().max(320).toLowerCase().trim(),
  password: z.string().min(12, 'Password must be at least 12 characters'),
  displayName: z.string().min(1).max(160).trim(),
  locale: z.string().default('en-US'),
  timezone: z.string().default('UTC'),
});
export type RegisterUserDto = z.infer<typeof RegisterUserSchema>;

export const LoginUserSchema = z.object({
  email: z.string().email().max(320).toLowerCase().trim(),
  password: z.string().min(1),
  mfaCode: z.string().optional(),
  rememberMe: z.boolean().optional().default(false),
});
export type LoginUserDto = z.infer<typeof LoginUserSchema>;

// ============================================================================
// 3. PROJECTS & TASKS SCHEMAS
// ============================================================================

export const CreateProjectSchema = z.object({
  workspaceId: z.string().uuid(),
  name: z.string().min(1).max(180).trim(),
  description: z.string().optional(),
  projectKey: z.string().max(20).optional(),
  priority: z.enum(['LOW', 'NORMAL', 'HIGH', 'URGENT']).default('NORMAL'),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});
export type CreateProjectDto = z.infer<typeof CreateProjectSchema>;

export const CreateTaskSchema = z.object({
  projectId: z.string().uuid(),
  parentTaskId: z.string().uuid().optional(),
  sectionId: z.string().uuid().optional(),
  title: z.string().min(1).max(240).trim(),
  description: z.string().optional(),
  priority: z.enum(['LOW', 'NORMAL', 'HIGH', 'URGENT']).default('NORMAL'),
  taskType: z.enum(['TASK', 'BUG', 'FEATURE', 'STORY', 'EPIC']).default('TASK'),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  estimatedMinutes: z.number().int().nonnegative().optional(),
  assigneeUserIds: z.array(z.string().uuid()).max(1).optional(),
});
export type CreateTaskDto = z.infer<typeof CreateTaskSchema>;

// ============================================================================
// 4. CLOUDEVENTS 1.0 ENVELOPE
// ============================================================================

export interface CloudEvent<T = Record<string, unknown>> {
  specversion: '1.0';
  id: string;
  source: string;
  type: string;
  subject: string;
  time: string;
  datacontenttype: 'application/json';
  tavryqoContext: {
    organizationId: string | null;
    workspaceId: string;
    actorUserId: string;
    correlationId: string;
    causationId: string;
  };
  data: T;
}
