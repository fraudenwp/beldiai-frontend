import { z } from "zod";

// Single source of truth for user shapes; the types in src/types/user.ts are
// inferred from these. Constraints mirror the backend Field() definitions.

export const userSchema = z.object({
  // The backend generates UUIDv7 keys, so the version is worth asserting
  id: z.uuidv7(),
  username: z.string().min(3).max(40),
  email: z.email().max(255),
  full_name: z.string().min(1).max(255),
  is_active: z.boolean(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }).nullable(),
});

// GET /user/ returns an envelope, not a bare array
export const userListSchema = z.object({
  total: z.number().int().nonnegative(),
  users: z.array(userSchema),
});

export const userCreateSchema = userSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
});

export const userUpdateSchema = userCreateSchema.partial();

export type User = z.infer<typeof userSchema>;
export type UserList = z.infer<typeof userListSchema>;
export type UserCreate = z.infer<typeof userCreateSchema>;
export type UserUpdate = z.infer<typeof userUpdateSchema>;
