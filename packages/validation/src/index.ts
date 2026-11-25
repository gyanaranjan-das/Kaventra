import { z } from 'zod';

/**
 * Reusable runtime validation utilities (TVQ-REP-001 Section 7.4)
 */

export const UuidSchema = z.string().uuid();

export const EmailSchema = z.string().email().max(320).toLowerCase().trim();

export const PasswordSchema = z
  .string()
  .min(12, 'Password must be at least 12 characters')
  .max(128, 'Password cannot exceed 128 characters');

export const PaginationSchema = z.object({
  limit: z.coerce.number().min(1).max(100).default(20),
  cursor: z.string().optional(),
  direction: z.enum(['forward', 'backward']).default('forward'),
});

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidUuid(id: string): boolean {
  return UuidSchema.safeParse(id).success;
}
