import axios from "axios";

// NEXT_PUBLIC_ so the browser can read it too; server code sees the same value.
const baseURL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

/**
 * Every backend path, in one place. Callers pass these to `api` rather than
 * writing URL strings inline, so a route rename is a single edit here instead
 * of a grep across actions, hooks and stores.
 *
 * The trailing slash matters: the backend declares collection routes with one
 * and item routes without, and FastAPI answers a mismatch with a 307 redirect.
 */
export const endpoints = {
  user: {
    list: "/user/",
    create: "/user/",
    get: (id: string) => `/user/${id}`,
    update: (id: string) => `/user/${id}`,
    delete: (id: string) => `/user/${id}`,
  },
  request: {
    list: "/request/",
    create: "/request/",
    get: (id: string) => `/request/${id}`,
    getByTrackingCode: (code: string) => `/request/tracking/${code}`,
    uploadFileByTrackingCode: (code: string) => `/request/tracking/${code}/files`,
    listFilesByTrackingCode: (code: string) => `/request/tracking/${code}/files`,
    downloadFileByTrackingCode: (code: string, fileId: string) =>
      `/request/tracking/${code}/files/${fileId}/download`,
  },
} as const;
