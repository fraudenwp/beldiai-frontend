"use client";

import useSWR from "swr";

import { api, endpoints } from "src/lib/axios";
import { departmentListSchema } from "src/schemas/department";

export function useDepartments() {
  const key = `${endpoints.department.list}?skip=0&limit=1000`;

  const { data, error, isLoading, mutate } = useSWR(key, async (url: string) => {
    const response = await api.get(url);
    return departmentListSchema.parse(response.data);
  });

  return { departments: data, error, isLoading, mutate };
}