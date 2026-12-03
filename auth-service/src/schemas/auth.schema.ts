import { phoneNumber } from "better-auth/plugins";
import { z } from "zod";

export const userRegisterSchema = z.object({
  name: z.string().trim().min(2).max(100),

  email: z.string().trim().email().max(255),

  password: z.string().min(8).max(128),
  phone: z.string().length(10).optional(),
  address: z.string().trim().optional(),
});

export const companyRegisterSchema = z.object({
  companyName: z.string().trim().min(2).max(150),
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(128),
  phone: z.string().length(10).optional(),
  address: z.string().trim().optional(),
  companySize: z.number().int().positive().optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(255),

  password: z.string().min(8).max(128),
});

export type UserRegisterInput = z.infer<typeof userRegisterSchema>;

export type CompanyRegisterInput = z.infer<typeof companyRegisterSchema>;

export type LoginInput = z.infer<typeof loginSchema>;
