"use client";

import Button, { type ButtonProps } from "@mui/material/Button";
import Link from "next/link";

export type LinkButtonProps = ButtonProps<typeof Link>;

/**
 * A MUI Button that navigates through next/link.
 *
 * `component={Link}` cannot be written directly in a Server Component: passing
 * a component across the server/client boundary throws "Functions cannot be
 * passed directly to Client Components". Binding it here, inside a client
 * module, keeps the calling section a Server Component.
 *
 * Only for real route changes -- for a same-page anchor, MUI's own `href`
 * renders a plain <a> and is enough.
 */
export function LinkButton(props: LinkButtonProps) {
  return <Button component={Link} {...props} />;
}
