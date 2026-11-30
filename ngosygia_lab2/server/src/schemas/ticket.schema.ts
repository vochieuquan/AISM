import { z } from 'zod';

export const CategoryEnum = z.enum(['BUG', 'FEATURE', 'TASK', 'IMPROVEMENT'], {
  errorMap: () => ({ message: 'Category phải là BUG, FEATURE, TASK, hoặc IMPROVEMENT' }),
});

export const StatusEnum = z.enum(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'], {
  errorMap: () => ({ message: 'Status phải là OPEN, IN_PROGRESS, RESOLVED, hoặc CLOSED' }),
});

export const PriorityEnum = z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], {
  errorMap: () => ({ message: 'Priority phải là LOW, MEDIUM, HIGH, hoặc CRITICAL' }),
});

export const createTicketSchema = z.object({
  title: z
    .string({ required_error: 'Tiêu đề không được để trống' })
    .trim()
    .min(3, { message: 'Tiêu đề phải có ít nhất 3 ký tự' })
    .max(100, { message: 'Tiêu đề không được vượt quá 100 ký tự' }),
  description: z.string().optional().nullable(),
  category: CategoryEnum.default('BUG'),
  status: StatusEnum.default('OPEN'),
  priority: PriorityEnum.default('MEDIUM'),
  assignee: z.string().optional().nullable(),
});

export const updateTicketSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, { message: 'Tiêu đề phải có ít nhất 3 ký tự' })
    .max(100, { message: 'Tiêu đề không được vượt quá 100 ký tự' })
    .optional(),
  description: z.string().optional().nullable(),
  category: CategoryEnum.optional(),
  status: StatusEnum.optional(),
  priority: PriorityEnum.optional(),
  assignee: z.string().optional().nullable(),
});

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type UpdateTicketInput = z.infer<typeof updateTicketSchema>;
