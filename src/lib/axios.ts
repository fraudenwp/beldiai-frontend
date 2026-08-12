import axios from "axios";

// NEXT_PUBLIC_ so the browser can read it too; server code sees the same value.
const baseURL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export const api = axios.create({
  baseURL: `${baseURL}/api`,
  headers: { "Content-Type": "application/json" },
});
