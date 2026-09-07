"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { registerSchema } from "src/schemas/auth";
import type { RegisterInput } from "src/types/auth";

/** react-hook-form wired to the zod register schema; validation rules live in one place. */
export function useRegisterForm() {
  return useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      email: "",
      full_name: "",
      password: "",
      passwordConfirm: "",
    },
  });
}