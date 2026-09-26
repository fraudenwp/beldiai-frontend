import { z } from "zod";

import { requestSchema } from "src/schemas/request";

const REVIEW_STATUS_OPTIONS = requestSchema.shape.review_status.options;
const RESOLUTION_STATUS_OPTIONS = requestSchema.shape.resolution_status.options;

export const departmentCountSchema = z.object({
  department_id: z.string().nullable(),
  department_name: z.string().nullable(),
  count: z.number().int().nonnegative(),
});

export const categoryCountSchema = z.object({
  request_category_id: z.string().nullable(),
  request_category_name: z.string().nullable(),
  count: z.number().int().nonnegative(),
});

export const reviewStatusCountSchema = z.object({
  status: z.enum(REVIEW_STATUS_OPTIONS),
  count: z.number().int().nonnegative(),
});

export const resolutionStatusCountSchema = z.object({
  status: z.enum(RESOLUTION_STATUS_OPTIONS),
  count: z.number().int().nonnegative(),
});

export const dailyCountSchema = z.object({
  day: z.string(), // ISO date, e.g. "2026-09-26"
  count: z.number().int().nonnegative(),
});

export const reportSummarySchema = z.object({
  total_requests: z.number().int().nonnegative(),
  by_department: z.array(departmentCountSchema),
  by_category: z.array(categoryCountSchema),
  by_review_status: z.array(reviewStatusCountSchema),
  by_resolution_status: z.array(resolutionStatusCountSchema),
  requests_over_time: z.array(dailyCountSchema),
  average_resolution_hours: z.number().nullable(),
});

export type ReportSummary = z.infer<typeof reportSummarySchema>;