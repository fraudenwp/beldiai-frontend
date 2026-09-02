"use server";

// Server actions for the request endpoints.

import axios from "axios";

import { api, endpoints } from "src/lib/axios";
import { requestSchema } from "src/schemas/request";
import type { Request, RequestCreate } from "src/types/request";

export type CreateRequestResult =
  | { success: true; request: Request }
  | { success: false; error: "validation" | "unknown" };

// Axios errors don't survive the server action -> client boundary (Next.js
// collapses them to a generic message + digest), so the failure has to be
// classified here and handed back as plain, serializable data.
export async function createRequest(data: RequestCreate): Promise<CreateRequestResult> {
  try {
    const response = await api.post(endpoints.request.create, data);
    return { success: true, request: requestSchema.parse(response.data) };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 422) {
      return { success: false, error: "validation" };
    }
    return { success: false, error: "unknown" };
  }
}
