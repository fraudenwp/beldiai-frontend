// Types are inferred from the zod schemas so validation and typing cannot drift.
import type { Request } from "src/schemas/request";

export type { Request, RequestCreate, RequestList } from "src/schemas/request";

export type ReviewStatus = Request["review_status"];
export type ResolutionStatus = Request["resolution_status"];

// Mirrors the backend's RequestSortField -- a small explicit allow-list,
// not an arbitrary column name.
export type RequestSortField = "created_at" | "priority_score";
export type SortOrder = "asc" | "desc";

export type RequestListParams = {
  skip?: number;
  limit?: number;
  department_id?: string;
  request_category_id?: string;
  request_type_id?: string;
  review_status?: ReviewStatus;
  resolution_status?: ResolutionStatus;
  sort_by?: RequestSortField;
  sort_order?: SortOrder;
};