// Types are inferred from the zod schemas so validation and typing cannot drift.
export type { Request, RequestCreate, RequestList } from "src/schemas/request";

export type RequestListParams = {
  skip?: number;
  limit?: number;
};
