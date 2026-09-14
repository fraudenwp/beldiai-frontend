/**
 * `next` comes straight from the query string, so anyone can hand out a
 * /giris?next=https://evil.example link. Only same-site paths are followed;
 * anything else (absolute URLs, protocol-relative "//host") falls back to
 * the homepage.
 */
export function safeNextPath(next: string | null): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return "/";
  }
  return next;
}
