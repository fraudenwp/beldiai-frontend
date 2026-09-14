// Deliberately a plain client-side function, not a "use server" action.
// Server actions run in a separate Node process that never sees the
// browser's in-memory access token (see store/authStore.ts's storage
// split) -- a server action calling this protected endpoint would always
// get a 401. This runs in the browser instead, where the axios request
// interceptor already attaches the token.

import axios from "axios";

import { api, endpoints } from "src/lib/axios";
import { requestSchema } from "src/schemas/request";
import type { Request } from "src/types/request";

// Typed from the response schema, so a status the backend doesn't know
// can't be sent. department_id null clears the assignment.
export type UpdateRequestPayload = Partial<
  Pick<Request, "department_id" | "review_status" | "resolution_status" | "resolution_description">
>;

export type UpdateRequestResult =
  | { success: true; request: Request }
  | { success: false; error: "validation" | "unknown" };

export async function updateRequest(
  requestId: string,
  payload: UpdateRequestPayload,
): Promise<UpdateRequestResult> {
  try {
    const response = await api.patch(endpoints.request.update(requestId), payload);
    return { success: true, request: requestSchema.parse(response.data) };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 422) {
      return { success: false, error: "validation" };
    }
    return { success: false, error: "unknown" };
  }
}
