import axios from "axios";

import { api, endpoints } from "src/lib/axios";
import { requestCategorySchema } from "src/schemas/request-category";
import type {
  RequestCategory,
  RequestCategoryCreate,
  RequestCategoryUpdate,
} from "src/schemas/request-category";

export type RequestCategoryMutationResult =
  | { success: true; category: RequestCategory }
  | { success: false; error: "name-taken" | "validation" | "unknown" };

export async function createRequestCategory(
  data: RequestCategoryCreate,
): Promise<RequestCategoryMutationResult> {
  try {
    const response = await api.post(endpoints.requestCategory.create, data);
    return { success: true, category: requestCategorySchema.parse(response.data) };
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

export async function updateRequestCategory(
  id: string,
  data: RequestCategoryUpdate,
): Promise<RequestCategoryMutationResult> {
  try {
    const response = await api.patch(endpoints.requestCategory.update(id), data);
    return { success: true, category: requestCategorySchema.parse(response.data) };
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

export async function deleteRequestCategory(id: string): Promise<boolean> {
  try {
    await api.delete(endpoints.requestCategory.delete(id));
    return true;
  } catch {
    return false;
  }
}