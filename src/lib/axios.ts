import axios from "axios";

import { useAuthStore } from "src/store/authStore";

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
  auth: {
    login: "/auth/login",
    refresh: "/auth/refresh",
    logout: "/auth/logout",
  },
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
    update: (id: string) => `/request/${id}`,
    getHistory: (id: string) => `/request/${id}/history/`,
    getByTrackingCode: (code: string) => `/request/tracking/${code}`,
    uploadFileByTrackingCode: (code: string) => `/request/tracking/${code}/files`,
    listFilesByTrackingCode: (code: string) => `/request/tracking/${code}/files`,
    downloadFileByTrackingCode: (code: string, fileId: string) =>
      `/request/tracking/${code}/files/${fileId}/download`,
  },

  department: {
    list: "/department/",
    get: (id: string) => `/department/${id}`,
    create: "/department/",
    update: (id: string) => `/department/${id}`,
    delete: (id: string) => `/department/${id}`,
  },
  departmentStaff: {
    list: "/department_staff/",
    get: (id: string) => `/department_staff/${id}`,
    create: "/department_staff/",
    update: (id: string) => `/department_staff/${id}`,
    delete: (id: string) => `/department_staff/${id}`,
  },
  report: {
    summary: (days?: number) => `/report/summary${days ? `?days=${days}` : ""}`,
  },
  requestCategory: {
    list: "/request_category/",
    get: (id: string) => `/request_category/${id}`,
    create: "/request_category/",
    update: (id: string) => `/request_category/${id}`,
    delete: (id: string) => `/request_category/${id}`,
  },
  requestType: {
    list: "/request_type/",
    get: (id: string) => `/request_type/${id}`,
    create: "/request_type/",
    update: (id: string) => `/request_type/${id}`,
    delete: (id: string) => `/request_type/${id}`,
  },
} as const;

// Attaches the access token to every request. Runs client-side only (the
// zustand store only has real data in the browser); server actions issue
// unauthenticated requests today since the pages that would need auth
// (admin/staff panels) are out of scope for this issue.
api.interceptors.request.use((config) => {
  if (typeof window === "undefined") return config;

  const { accessToken } = useAuthStore.getState();
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// On a 401, try one silent refresh and retry the original request. If the
// refresh itself fails (revoked/expired refresh token), clear the session --
// the protected-route layer (next commit) is what actually redirects to
// /giris, this just makes sure a dead session doesn't linger silently.
let refreshPromise: Promise<string | null> | null = null;

export async function refreshAccessToken(): Promise<string | null> {
  const { refreshToken } = useAuthStore.getState();
  if (!refreshToken) return null;

  try {
    const response = await axios.post(`${baseURL}${endpoints.auth.refresh}`, {
      refresh_token: refreshToken,
    });
    const accessToken: string = response.data.access_token;
    useAuthStore.getState().setTokens(accessToken, null);
    return accessToken;
  } catch {
    useAuthStore.getState().clear();
    return null;
  }
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status !== 401 || original._retried) {
      return Promise.reject(error);
    }
    original._retried = true;

    // Concurrent 401s share one refresh call instead of each firing their own.
    refreshPromise ??= refreshAccessToken().finally(() => {
      refreshPromise = null;
    });
    const newAccessToken = await refreshPromise;

    if (!newAccessToken) {
      return Promise.reject(error);
    }
    original.headers.Authorization = `Bearer ${newAccessToken}`;
    return api(original);
  }
);