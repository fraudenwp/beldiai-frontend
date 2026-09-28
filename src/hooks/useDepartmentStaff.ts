"use client";

import useSWR from "swr";

import { api, endpoints } from "src/lib/axios";
import { departmentStaffListSchema } from "src/schemas/department-staff";

export function useDepartmentStaff() {
  const key = `${endpoints.departmentStaff.list}?skip=0&limit=1000`;

  const { data, error, isLoading, mutate } = useSWR(key, async (url: string) => {
    const response = await api.get(url);
    return departmentStaffListSchema.parse(response.data);
  });

  return { staff: data, error, isLoading, mutate };
}