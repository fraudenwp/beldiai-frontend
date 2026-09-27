import axios from "axios";

import { api, endpoints } from "src/lib/axios";
import { departmentStaffSchema } from "src/schemas/department-staff";
import type {
  DepartmentStaff,
  DepartmentStaffCreate,
  DepartmentStaffUpdate,
} from "src/schemas/department-staff";

export type DepartmentStaffMutationResult =
  | { success: true; staff: DepartmentStaff }
  | { success: false; error: "email-taken" | "validation" | "unknown" };

export async function createDepartmentStaff(
  data: DepartmentStaffCreate,
): Promise<DepartmentStaffMutationResult> {
  const { passwordConfirm: _passwordConfirm, ...payload } = data;
  try {
    const response = await api.post(endpoints.departmentStaff.create, payload);
    return { success: true, staff: departmentStaffSchema.parse(response.data) };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 409) {
      return { success: false, error: "email-taken" };
    }
    if (axios.isAxiosError(error) && error.response?.status === 422) {
      return { success: false, error: "validation" };
    }
    return { success: false, error: "unknown" };
  }
}

export async function updateDepartmentStaff(
  id: string,
  data: DepartmentStaffUpdate,
): Promise<DepartmentStaffMutationResult> {
  try {
    const response = await api.patch(endpoints.departmentStaff.update(id), data);
    return { success: true, staff: departmentStaffSchema.parse(response.data) };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 409) {
      return { success: false, error: "email-taken" };
    }
    if (axios.isAxiosError(error) && error.response?.status === 422) {
      return { success: false, error: "validation" };
    }
    return { success: false, error: "unknown" };
  }
}

export async function deleteDepartmentStaff(id: string): Promise<boolean> {
  try {
    await api.delete(endpoints.departmentStaff.delete(id));
    return true;
  } catch {
    return false;
  }
}