"use client";

import useSWR from "swr";

import { api, endpoints } from "src/lib/axios";
import { userListSchema, userSchema } from "src/schemas/user";
import type { UserListParams } from "src/types/user";

// Responses are validated on the way in, so a backend change surfaces here
// rather than as a render-time crash deeper in the tree.

export function useUsers({ skip = 0, limit = 100 }: UserListParams = {}) {
  const query = new URLSearchParams({
    skip: String(skip),
    limit: String(limit),
  });
  const key = `${endpoints.user.list}?${query}`;

  const { data, error, isLoading, mutate } = useSWR(key, async (url: string) => {
    const response = await api.get(url);
    return userListSchema.parse(response.data);
  });

  return { users: data, error, isLoading, mutate };
}

export function useUser(id: string | null) {
  // A null key tells SWR to skip the request entirely
  const key = id === null ? null : endpoints.user.get(id);

  const { data, error, isLoading, mutate } = useSWR(key, async (url: string) => {
    const response = await api.get(url);
    return userSchema.parse(response.data);
  });

  return { user: data, error, isLoading, mutate };
}
