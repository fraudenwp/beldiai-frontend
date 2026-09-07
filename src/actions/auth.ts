"use server";

// Server actions for the auth endpoints.

import axios from "axios";

import { api, endpoints } from "src/lib/axios";
import { tokenResponseSchema } from "src/schemas/auth";
import type { LoginInput, RegisterInput, TokenResponse } from "src/types/auth";

export type AuthResult =
  | { success: true; tokens: TokenResponse }
  | { success: false; error: "invalid-credentials" | "email-taken" | "unknown" };

// Axios errors don't survive the server action -> client boundary (Next.js
// collapses them to a generic message + digest), so the failure has to be
// classified here and handed back as plain, serializable data.
export async function login(data: LoginInput): Promise<AuthResult> {
  try {
    const response = await api.post(endpoints.auth.login, data);
    return { success: true, tokens: tokenResponseSchema.parse(response.data) };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      return { success: false, error: "invalid-credentials" };
    }
    return { success: false, error: "unknown" };
  }
}

export async function register(data: RegisterInput): Promise<AuthResult> {
  const { passwordConfirm: _passwordConfirm, ...payload } = data;
  try {
    // Registration doesn't log the citizen in by itself -- it just creates
    // the account. The register form calls login() right after on success,
    // same as a citizen typing their new credentials in themselves would.
    await api.post(endpoints.user.create, { ...payload, is_active: true });
    return await login({ email: data.email, password: data.password });
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 409) {
      return { success: false, error: "email-taken" };
    }
    return { success: false, error: "unknown" };
  }
}

export async function logout(refreshToken: string): Promise<void> {
  try {
    await api.post(endpoints.auth.logout, { refresh_token: refreshToken });
  } catch {
    // Best-effort: if the backend call fails, the client still clears its
    // own tokens (see the logout button) -- a stale server-side denylist
    // entry is far less harmful than a client stuck unable to log out.
  }
}