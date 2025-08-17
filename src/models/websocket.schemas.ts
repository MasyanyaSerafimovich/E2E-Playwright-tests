import { z } from 'zod';

// Backend push message schemas
export const BackendTokenMessageSchema = z.object({
  secret_key: z.string().min(1, 'Secret key should not be empty'),
});

export const BackendPushMessageSchema = z.object({
  type: z.string(),
  data: z.string(),
});

// Locale push schema (based on test requirements)
export const LocalePushSchema = z.object({
  type: z.literal('locale'),
  data: z.literal('en'),
});

// Client auth request schema
export const ClientAuthRequestSchema = z.object({
  secret_key: z.string(),
  type: z.literal('AUTH:register'),
  name: z.string(),
  password: z.string(),
});

// Backend response schemas
export const BackendSuccessResponseSchema = z.object({
  success: z.literal(true),
  message: z.string(),
});

export const BackendErrorResponseSchema = z.object({
  success: z.literal(false),
  error: z.string(),
});

// Union type for backend responses
export const BackendResponseSchema = z.union([
  BackendSuccessResponseSchema,
  BackendErrorResponseSchema,
]);

// Type exports
export type BackendTokenMessage = z.infer<typeof BackendTokenMessageSchema>;
export type BackendPushMessage = z.infer<typeof BackendPushMessageSchema>;
export type LocalePush = z.infer<typeof LocalePushSchema>;
export type ClientAuthRequest = z.infer<typeof ClientAuthRequestSchema>;
export type BackendSuccessResponse = z.infer<typeof BackendSuccessResponseSchema>;
export type BackendErrorResponse = z.infer<typeof BackendErrorResponseSchema>;
export type BackendResponse = z.infer<typeof BackendResponseSchema>;