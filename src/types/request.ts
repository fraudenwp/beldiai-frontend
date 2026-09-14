// Types are inferred from the zod schemas so validation and typing cannot drift.
import type { Request } from "src/schemas/request";

export type { Request, RequestCreate, RequestList } from "src/schemas/request";

export type ReviewStatus = Request["review_status"];
export type ResolutionStatus = Request["resolution_status"];

export type RequestListParams = {
  skip?: number;
  limit?: number;
  department_id?: string;
  request_category_id?: string;
  request_type_id?: string;
  review_status?: ReviewStatus;
  resolution_status?: ResolutionStatus;
};
