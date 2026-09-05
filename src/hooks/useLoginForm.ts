"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { loginSchema } from "src/schemas/auth";
import type { LoginInput } from "src/types/auth";

/** react-hook-form wired to the zod login schema; validation rules live in one place. */
export function useLoginForm() {
  return useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
}