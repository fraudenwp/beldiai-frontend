"use client";

import useSWR from "swr";

import { api, endpoints } from "src/lib/axios";
import { reportSummarySchema } from "src/schemas/report";

export function useReport(days?: number) {
  const key = endpoints.report.summary(days);

  const { data, error, isLoading } = useSWR(key, async (url: string) => {
    const response = await api.get(url);
    return reportSummarySchema.parse(response.data);
  });

  return { report: data, error, isLoading };
}