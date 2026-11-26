import { z } from 'zod';

export const chatRequestSchema = z.object({
  userId: z.string()
    .trim()
    .min(3, 'userId must be at least 3 characters')
    .max(64, 'userId must be 64 characters or fewer')
    .regex(/^[A-Za-z0-9_-]+$/, 'userId may contain letters, numbers, underscores, and hyphens'),
  message: z.string()
    .trim()
    .min(1, 'message must not be empty')
    .max(2000, 'message must be 2000 characters or fewer')
}).strict();

export const aiResponseSchema = z.object({
  intent: z.enum(['deposit_issue', 'withdrawal_issue', 'account_access', 'bonus_query', 'other']),
  sentiment: z.enum(['positive', 'neutral', 'negative']),
  priority: z.enum(['low', 'medium', 'high']),
  language: z.string().trim().min(1).max(50),
  response: z.string().trim().min(1).max(2000)
}).strict();
