"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { departmentStaffUpdateSchema } from "src/schemas/department-staff";
import type { DepartmentStaff, DepartmentStaffUpdate } from "src/schemas/department-staff";

/** Editing never touches the password -- there is no self-service
 * "change password" endpoint, so this form's fields are a strict subset
 * of the create form's, matching DepartmentStaffUpdate. */
export function useDepartmentStaffEditForm(staff: DepartmentStaff) {
  return useForm<DepartmentStaffUpdate>({
    resolver: zodResolver(departmentStaffUpdateSchema),
    defaultValues: {
      department_id: staff.department_id,
      first_name: staff.first_name,
      last_name: staff.last_name,
      email: staff.email,
      phone: staff.phone,
      is_active: staff.is_active,
    },
  });
}