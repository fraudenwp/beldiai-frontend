"use server";

// Server actions for the user endpoints. Not wired into any page yet.

import { api } from "src/lib/axios";
import { userListSchema, userSchema } from "src/schemas/user";
import type { UserCreate, UserListParams, UserUpdate } from "src/types/user";

export async function getUsers({ skip = 0, limit = 100 }: UserListParams = {}) {
  const response = await api.get("/users", { params: { skip, limit } });
  return userListSchema.parse(response.data);
}

export async function getUser(id: number) {
  const response = await api.get(`/users/${id}`);
  return userSchema.parse(response.data);
}

export async function createUser(data: UserCreate) {
  const response = await api.post("/users", data);
  return userSchema.parse(response.data);
}

export async function updateUser(id: number, data: UserUpdate) {
  const response = await api.patch(`/users/${id}`, data);
  return userSchema.parse(response.data);
}

export async function deleteUser(id: number) {
  await api.delete(`/users/${id}`);
}
