import { z } from "zod";

export const departmentSchema = z.object({
  id: z.uuidv7(),
  created_at: z.iso.datetime({ local: true }),
  updated_at: z.iso.datetime({ local: true }).nullable(),
  name: z.string(),
  description: z.string().nullable(),
  is_active: z.boolean(),
});

export const departmentListSchema = z.object({
  total: z.number().int().nonnegative(),
  departments: z.array(departmentSchema),
});

export type Department = z.infer<typeof departmentSchema>;
export type DepartmentList = z.infer<typeof departmentListSchema>;
