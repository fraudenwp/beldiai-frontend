// Types are inferred from the zod schemas so validation and typing cannot drift.
export type { LoginInput, RegisterInput, TokenResponse } from "src/schemas/auth";

// Decoded (not verified -- see src/lib/jwt.ts) JWT payload. Mirrors the
// backend's token payload (src/utils/token.py): sub/role/type/iat/exp only.
export type Role = "citizen" | "staff" | "administrator";

export type DecodedToken = {
  sub: string;
  role: Role;
  type: "access" | "refresh";
  iat: number;
  exp: number;
};