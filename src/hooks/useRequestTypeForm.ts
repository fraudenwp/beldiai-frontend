"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { requestTypeCreateSchema } from "src/schemas/request-type";
import type { RequestType, RequestTypeCreate } from "src/schemas/request-type";

export function useRequestTypeForm(defaultValues?: RequestType) {
  return useForm<RequestTypeCreate>({
    resolver: zodResolver(requestTypeCreateSchema),
    defaultValues: {
      name: defaultValues?.name ?? "",
    },
  });
}