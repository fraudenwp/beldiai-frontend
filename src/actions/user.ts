"use server";

// Server actions for the user endpoints. Not wired into any page yet.

import type {
  User,
  UserCreate,
  UserListParams,
  UserUpdate,
} from "src/types/user";

const API_URL = process.env.API_URL ?? "http://localhost:8000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}/api${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `${init?.method ?? "GET"} ${path} failed (${response.status}): ${body}`,
    );
  }

  // 204 No Content has no body to parse
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export async function getUsers({ skip = 0, limit = 100 }: UserListParams = {}) {
  const query = new URLSearchParams({
    skip: String(skip),
    limit: String(limit),
  });
  return request<User[]>(`/users?${query}`);
}

export async function getUser(id: number) {
  return request<User>(`/users/${id}`);
}

export async function createUser(data: UserCreate) {
  return request<User>("/users", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateUser(id: number, data: UserUpdate) {
  return request<User>(`/users/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteUser(id: number) {
  return request<void>(`/users/${id}`, { method: "DELETE" });
}
