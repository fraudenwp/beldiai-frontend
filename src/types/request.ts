export type { Request, RequestCreate, RequestList } from "src/schemas/request";

export type RequestListParams = {
  skip?: number;
  limit?: number;
  department_id?: string;
  request_category_id?: string;
  request_type_id?: string;
  review_status?: string;
  resolution_status?: string;
};