import { z } from "zod";

// Mirrors the backend's TokenResponse (src/models/categories/basemodels/response/auth.py).
export const tokenResponseSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string().nullable(),
  token_type: z.string(),
});

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1, "Parola gerekli"),
});

// Password rule mirrors the backend's UserCreate.password (min_length=8) --
// the two repos have no shared schema, so this has to be kept in sync by hand.
export const registerSchema = z
  .object({
    username: z.string().min(3).max(40),
    email: z.email().max(255),
    full_name: z.string().min(1).max(255),
    password: z.string().min(8, "Parola en az 8 karakter olmalı"),
    passwordConfirm: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: "Parolalar eşleşmiyor",
    path: ["passwordConfirm"],
  });

export type TokenResponse = z.infer<typeof tokenResponseSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;