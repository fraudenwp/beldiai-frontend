"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { requestCreateSchema } from "src/schemas/request";
import type { RequestCreate } from "src/types/request";

/** react-hook-form wired to the zod create schema; validation rules live in one place. */
export function useRequestForm(defaultValues?: Partial<RequestCreate>) {
  return useForm<RequestCreate>({
    resolver: zodResolver(requestCreateSchema),
    defaultValues: {
      description: "",
      is_anonymous: false,
      ...defaultValues,
    },
  });
}
