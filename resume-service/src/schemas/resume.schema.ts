import { z } from "zod";

export const resumeIdParam = z.object({
  id: z.string().uuid("Invalid resume id"),
});

export const createResumeSchema = z.object({
  userId: z.string().uuid("Invalid user id"),
  title: z.string().trim().min(1).max(200).default("Untitled resume"),
  data: z.record(z.string(), z.any()),
});

export const updateResumeSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  data: z.record(z.string(), z.any()).optional(),
});

export const listResumesQuery = z.object({
  userId: z.string().uuid("Invalid user id").optional(),
  limit: z.coerce.number().int().positive().max(100).default(20),
  offset: z.coerce.number().int().nonnegative().default(0),
});

export type CreateResumeInput = z.infer<typeof createResumeSchema>;
export type UpdateResumeInput = z.infer<typeof updateResumeSchema>;
export type ListResumesQuery = z.infer<typeof listResumesQuery>;
