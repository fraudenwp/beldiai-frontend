import { z } from "zod";

export const requestTypeSchema = z.object({
  id: z.uuidv7(),
  created_at: z.iso.datetime({ local: true }),
  updated_at: z.iso.datetime({ local: true }).nullable(),
  name: z.string(),
});

export const requestTypeListSchema = z.object({
  total: z.number().int().nonnegative(),
  request_types: z.array(requestTypeSchema),
});

export const requestTypeCreateSchema = z.object({
  name: z.string().min(1, "Tip adı zorunludur").max(100, "Tip adı en fazla 100 karakter olabilir"),
});

export const requestTypeUpdateSchema = requestTypeCreateSchema.partial();

export type RequestType = z.infer<typeof requestTypeSchema>;
export type RequestTypeList = z.infer<typeof requestTypeListSchema>;
export type RequestTypeCreate = z.infer<typeof requestTypeCreateSchema>;
export type RequestTypeUpdate = z.infer<typeof requestTypeUpdateSchema>;