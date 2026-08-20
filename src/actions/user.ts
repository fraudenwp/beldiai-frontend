"use server";

// Server actions for the user endpoints. Not wired into any page yet.

import { api, endpoints } from "src/lib/axios";
import { userListSchema, userSchema } from "src/schemas/user";
import type { UserCreate, UserListParams, UserUpdate } from "src/types/user";

export async function getUsers({ skip = 0, limit = 100 }: UserListParams = {}) {
  const response = await api.get(endpoints.user.list, { params: { skip, limit } });
  return userListSchema.parse(response.data);
}

export async function getUser(id: string) {
  const response = await api.get(endpoints.user.get(id));
  return userSchema.parse(response.data);
}

export async function createUser(data: UserCreate) {
  const response = await api.post(endpoints.user.create, data);
  return userSchema.parse(response.data);
}

export async function updateUser(id: string, data: UserUpdate) {
  const response = await api.patch(endpoints.user.update(id), data);
  return userSchema.parse(response.data);
}

export async function deleteUser(id: string) {
  await api.delete(endpoints.user.delete(id));
}
