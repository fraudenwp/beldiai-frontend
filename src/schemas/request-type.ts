import { z } from "zod";

export const requestTypeSchema = z.object({
  id: z.uuidv7(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }).nullable(),
  name: z.string(),
});

export const requestTypeListSchema = z.object({
  total: z.number().int().nonnegative(),
  request_types: z.array(requestTypeSchema),
});

export type RequestType = z.infer<typeof requestTypeSchema>;
export type RequestTypeList = z.infer<typeof requestTypeListSchema>;
