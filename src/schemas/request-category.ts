import { z } from "zod";

export const requestCategorySchema = z.object({
  id: z.uuidv7(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }).nullable(),
  name: z.string(),
});

export const requestCategoryListSchema = z.object({
  total: z.number().int().nonnegative(),
  request_categories: z.array(requestCategorySchema),
});

export type RequestCategory = z.infer<typeof requestCategorySchema>;
export type RequestCategoryList = z.infer<typeof requestCategoryListSchema>;
