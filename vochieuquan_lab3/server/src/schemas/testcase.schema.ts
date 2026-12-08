import { z } from "zod";

export const PriorityEnum = z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"], {
  errorMap: () => ({ message: "Priority must be one of: LOW, MEDIUM, HIGH, CRITICAL" }),
});

export const StatusEnum = z.enum(["DRAFT", "ACTIVE", "DEPRECATED"], {
  errorMap: () => ({ message: "Status must be one of: DRAFT, ACTIVE, DEPRECATED" }),
});

export const CreateTestCaseSchema = z.object({
  title: z
    .string({ required_error: "Title is required" })
    .trim()
    .min(1, { message: "Title cannot be empty" })
    .max(200, { message: "Title must not exceed 200 characters" }),
  description: z.string().trim().max(2000, { message: "Description must not exceed 2000 characters" }).optional().nullable(),
  priority: PriorityEnum.default("MEDIUM"),
  status: StatusEnum.default("ACTIVE"),
});

export const UpdateTestCaseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { message: "Title cannot be empty" })
    .max(200, { message: "Title must not exceed 200 characters" })
    .optional(),
  description: z.string().trim().max(2000, { message: "Description must not exceed 2000 characters" }).optional().nullable(),
  priority: PriorityEnum.optional(),
  status: StatusEnum.optional(),
});

export type CreateTestCaseInput = z.infer<typeof CreateTestCaseSchema>;
export type UpdateTestCaseInput = z.infer<typeof UpdateTestCaseSchema>;
