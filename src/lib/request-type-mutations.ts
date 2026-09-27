import axios from "axios";

import { api, endpoints } from "src/lib/axios";
import { requestTypeSchema } from "src/schemas/request-type";
import type { RequestType, RequestTypeCreate, RequestTypeUpdate } from "src/schemas/request-type";

export type RequestTypeMutationResult =
  | { success: true; type: RequestType }
  | { success: false; error: "name-taken" | "validation" | "unknown" };

export async function createRequestType(data: RequestTypeCreate): Promise<RequestTypeMutationResult> {
  try {
    const response = await api.post(endpoints.requestType.create, data);
    return { success: true, type: requestTypeSchema.parse(response.data) };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 409) {
      return { success: false, error: "name-taken" };
    }
    if (axios.isAxiosError(error) && error.response?.status === 422) {
      return { success: false, error: "validation" };
    }
    return { success: false, error: "unknown" };
  }
}

export async function updateRequestType(
  id: string,
  data: RequestTypeUpdate,
): Promise<RequestTypeMutationResult> {
  try {
    const response = await api.patch(endpoints.requestType.update(id), data);
    return { success: true, type: requestTypeSchema.parse(response.data) };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 409) {
      return { success: false, error: "name-taken" };
    }
    if (axios.isAxiosError(error) && error.response?.status === 422) {
      return { success: false, error: "validation" };
    }
    return { success: false, error: "unknown" };
  }
}

export async function deleteRequestType(id: string): Promise<boolean> {
  try {
    await api.delete(endpoints.requestType.delete(id));
    return true;
  } catch {
    return false;
  }
}