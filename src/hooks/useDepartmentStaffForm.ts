"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { departmentStaffCreateSchema } from "src/schemas/department-staff";
import type { DepartmentStaffCreate } from "src/schemas/department-staff";

/** react-hook-form wired to the zod department-staff create schema. Used
 * only for creation -- editing an existing staff member goes through a
 * separate, smaller form with no password fields (see useDepartmentStaffEditForm). */
export function useDepartmentStaffForm() {
  return useForm<DepartmentStaffCreate>({
    resolver: zodResolver(departmentStaffCreateSchema),
    defaultValues: {
      department_id: "",
      first_name: "",
      last_name: "",
      email: "",
      phone: null,
      is_active: true,
      password: "",
      passwordConfirm: "",
    },
  });
}