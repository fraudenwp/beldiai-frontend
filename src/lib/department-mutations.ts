// Deliberately plain client-side functions, not "use server" actions --
// same reasoning as request-mutations.ts: server actions run in a Node
// process that never sees the browser's in-memory access token, so they'd
// always get a 401 against these protected endpoints.

import axios from "axios";

import { api, endpoints } from "src/lib/axios";
import { departmentSchema } from "src/schemas/department";
import type { Department, DepartmentCreate, DepartmentUpdate } from "src/schemas/department";

export type DepartmentMutationResult =
  | { success: true; department: Department }
  | { success: false; error: "name-taken" | "validation" | "unknown" };

export async function createDepartment(data: DepartmentCreate): Promise<DepartmentMutationResult> {
  try {
    const response = await api.post(endpoints.department.create, data);
    return { success: true, department: departmentSchema.parse(response.data) };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 409) {
      return { success: false, error: "name-taken" };
    }
    if (axios.isAxiosError(error) && error.response?.status === 422) {
      return { success: false, error: "validation" };
    }
    return { success: false, error: "unknown" };
  }
}

export async function updateDepartment(
  id: string,
  data: DepartmentUpdate,
): Promise<DepartmentMutationResult> {
  try {
    const response = await api.patch(endpoints.department.update(id), data);
    return { success: true, department: departmentSchema.parse(response.data) };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 409) {
      return { success: false, error: "name-taken" };
    }
    if (axios.isAxiosError(error) && error.response?.status === 422) {
      return { success: false, error: "validation" };
    }
    return { success: false, error: "unknown" };
  }
}

export async function deleteDepartment(id: string): Promise<boolean> {
  try {
    await api.delete(endpoints.department.delete(id));
    return true;
  } catch {
    return false;
  }
}