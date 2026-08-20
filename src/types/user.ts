// Types are inferred from the zod schemas so validation and typing cannot drift.
export type { User, UserCreate, UserList, UserUpdate } from "src/schemas/user";

export type UserListParams = {
  skip?: number;
  limit?: number;
};
