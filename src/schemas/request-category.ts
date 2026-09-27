import { z } from "zod";

export const requestCategorySchema = z.object({
  id: z.uuidv7(),
  created_at: z.iso.datetime({ local: true }),
  updated_at: z.iso.datetime({ local: true }).nullable(),
  name: z.string(),
  default_department_id: z.string().nullable(),
  default_priority: z.number().int().min(2).max(5).nullable(),
});

export const requestCategoryListSchema = z.object({
  total: z.number().int().nonnegative(),
  request_categories: z.array(requestCategorySchema),
});

export const requestCategoryCreateSchema = z.object({
  name: z.string().min(1, "Kategori adı zorunludur").max(100, "Kategori adı en fazla 100 karakter olabilir"),
  default_department_id: z.string().nullable().optional(),
  default_priority: z.number().int().min(2).max(5).nullable().optional(),
});

export const requestCategoryUpdateSchema = requestCategoryCreateSchema.partial();

export type RequestCategory = z.infer<typeof requestCategorySchema>;
export type RequestCategoryList = z.infer<typeof requestCategoryListSchema>;
export type RequestCategoryCreate = z.infer<typeof requestCategoryCreateSchema>;
export type RequestCategoryUpdate = z.infer<typeof requestCategoryUpdateSchema>;