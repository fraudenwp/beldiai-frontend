"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { departmentCreateSchema } from "src/schemas/department";
import type { DepartmentCreate } from "src/schemas/department";

/** react-hook-form wired to the zod department schema; used for both
 * create and edit -- a department's name shouldn't become empty on edit
 * either, so the same required-fields schema applies to both. */
export function useDepartmentForm(defaultValues?: Partial<DepartmentCreate>) {
  return useForm<DepartmentCreate>({
    resolver: zodResolver(departmentCreateSchema),
    defaultValues: {
      name: "",
      description: null,
      is_active: true,
      ...defaultValues,
    },
  });
}