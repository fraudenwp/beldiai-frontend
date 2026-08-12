import { z } from "zod";

// Single source of truth for user shapes; the types in src/types/user.ts are
// inferred from these. Constraints mirror the backend Field() definitions.

export const userSchema = z.object({
  id: z.number().int().positive(),
  username: z.string().min(3).max(40),
  email: z.email().max(255),
  full_name: z.string().min(1).max(255),
  is_active: z.boolean(),
  created_at: z.iso.datetime(),
});

export const userListSchema = z.array(userSchema);

export const userCreateSchema = userSchema.omit({
  id: true,
  created_at: true,
});

export const userUpdateSchema = userCreateSchema.partial();

export type User = z.infer<typeof userSchema>;
export type UserCreate = z.infer<typeof userCreateSchema>;
export type UserUpdate = z.infer<typeof userUpdateSchema>;
