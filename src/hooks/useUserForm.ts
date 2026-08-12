"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { userCreateSchema } from "src/schemas/user";
import type { UserCreate } from "src/types/user";

/** react-hook-form wired to the zod create schema; validation rules live in one place. */
export function useUserForm(defaultValues?: Partial<UserCreate>) {
  return useForm<UserCreate>({
    resolver: zodResolver(userCreateSchema),
    defaultValues: {
      username: "",
      email: "",
      full_name: "",
      is_active: true,
      ...defaultValues,
    },
  });
}
