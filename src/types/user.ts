// Mirrors the backend schemas in src/models/basemodels/user.py.
// Field names stay snake_case so responses need no mapping.

export type User = {
  id: number;
  username: string;
  email: string;
  full_name: string;
  is_active: boolean;
  /** ISO 8601 timestamp, e.g. "2026-08-10T12:00:00Z" */
  created_at: string;
};

export type UserCreate = {
  username: string;
  email: string;
  full_name: string;
  is_active?: boolean;
};

/** Partial update; omitted fields are left untouched by the API. */
export type UserUpdate = Partial<UserCreate>;

export type UserListParams = {
  skip?: number;
  limit?: number;
};
