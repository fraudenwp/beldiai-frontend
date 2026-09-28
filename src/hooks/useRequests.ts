"use client";

import useSWR from "swr";

import { api, endpoints } from "src/lib/axios";
import { requestListSchema, requestSchema } from "src/schemas/request";
import type { RequestListParams } from "src/types/request";

// Responses are validated on the way in, so a backend change surfaces here
// rather than as a render-time crash deeper in the tree.

export function useRequests({
  skip = 0,
  limit = 20,
  department_id,
  request_category_id,
  request_type_id,
  review_status,
  resolution_status,
  sort_by,
  sort_order,
}: RequestListParams = {}) {
  const query = new URLSearchParams({
    skip: String(skip),
    limit: String(limit),
  });
  if (department_id) query.set("department_id", department_id);
  if (request_category_id) query.set("request_category_id", request_category_id);
  if (request_type_id) query.set("request_type_id", request_type_id);
  if (review_status) query.set("review_status", review_status);
  if (resolution_status) query.set("resolution_status", resolution_status);
  if (sort_by) query.set("sort_by", sort_by);
  if (sort_order) query.set("sort_order", sort_order);

  const key = `${endpoints.request.list}?${query}`;

  const { data, error, isLoading, mutate } = useSWR(key, async (url: string) => {
    const response = await api.get(url);
    return requestListSchema.parse(response.data);
  });

  return { requests: data, error, isLoading, mutate };
}

export function useRequest(trackingCode: string | null) {
  // A null key tells SWR to skip the request entirely
  const key = trackingCode === null ? null : endpoints.request.getByTrackingCode(trackingCode);

  const { data, error, isLoading, mutate } = useSWR(key, async (url: string) => {
    const response = await api.get(url);
    return requestSchema.parse(response.data);
  });

  return { request: data, error, isLoading, mutate };
}

export function useRequestById(id: string | null) {
  // Used by the operator panel (staff/admin), unlike useRequest above which
  // is the citizen/guest tracking-code lookup -- different endpoint, same
  // response shape.
  const key = id === null ? null : endpoints.request.get(id);

  const { data, error, isLoading, mutate } = useSWR(key, async (url: string) => {
    const response = await api.get(url);
    return requestSchema.parse(response.data);
  });

  return { request: data, error, isLoading, mutate };
}