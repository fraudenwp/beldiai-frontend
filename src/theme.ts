"use client";

import { createTheme } from "@mui/material/styles";

// 'use client' is required: ThemeProvider is a client component, so the theme
// object it receives has to come from the client graph too.
export const theme = createTheme({
  cssVariables: true,
  palette: {
    primary: { main: "#1B5E20" },
    secondary: { main: "#B71C1C" },
  },
  typography: {
    // Matches the Geist face next/font loads in the root layout
    fontFamily: "var(--font-geist-sans), Arial, sans-serif",
    h1: { fontSize: "2.75rem", fontWeight: 700, lineHeight: 1.15 },
    h2: { fontSize: "2rem", fontWeight: 700 },
    h3: { fontSize: "1.25rem", fontWeight: 600 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { textTransform: "none", fontWeight: 600 } },
    },
  },
});

export default theme;
