"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { requestCategoryCreateSchema } from "src/schemas/request-category";
import type { RequestCategory, RequestCategoryCreate } from "src/schemas/request-category";

export function useRequestCategoryForm(defaultValues?: RequestCategory) {
  return useForm<RequestCategoryCreate>({
    resolver: zodResolver(requestCategoryCreateSchema),
    defaultValues: {
      name: defaultValues?.name ?? "",
      default_department_id: defaultValues?.default_department_id ?? null,
      default_priority: defaultValues?.default_priority ?? null,
    },
  });
}