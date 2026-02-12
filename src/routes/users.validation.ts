import { z } from "zod";

// reusable validators
const usernameRegex = /^[a-z0-9]+$/;

export const createUserSchema = z.object({
  body: z.object({
    name: z.string().min(1, { message: "Name is required" }),

    username: z
      .string()
      .min(3, { message: "Username must be at least 3 characters" })
      .regex(usernameRegex, {
        message: "Username must be lowercase alphanumeric",
      }),

    email: z.string().email({ message: "Invalid email address" }),

    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters" }),
  }),
});

export const getUserSchema = z.object({
  params: z.object({
    id: z.string().uuid({ message: "Invalid user ID" }),
  }),
});

export const getUsersQuerySchema = z.object({
  query: z.object({
    search: z.string().optional(),

    limit: z.coerce.number().int().positive().optional(),

    offset: z.coerce.number().int().min(0).optional(),

    sortBy: z.enum(["createdAt", "name", "email"]).optional(),

    order: z.enum(["asc", "desc"]).optional(),
  }),
});
