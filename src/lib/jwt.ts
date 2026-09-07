import type { DecodedToken } from "src/types/auth";

/**
 * Reads a JWT's payload without verifying its signature. This is display-only
 * (showing the role/name in the UI); the backend re-verifies the signature on
 * every request regardless, so a tampered token still can't do anything --
 * it would just render wrong in the UI until the next request fails with 401.
 */
export function decodeToken(token: string): DecodedToken | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;

    // atob expects standard base64; JWTs use the URL-safe variant.
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(base64);
    return JSON.parse(json) as DecodedToken;
  } catch {
    return null;
  }
}

export function isTokenExpired(decoded: DecodedToken): boolean {
  const nowInSeconds = Math.floor(Date.now() / 1000);
  return decoded.exp <= nowInSeconds;
}