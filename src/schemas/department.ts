import { z } from "zod";

export const departmentSchema = z.object({
  id: z.uuidv7(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }).nullable(),
  name: z.string(),
  description: z.string().nullable(),
  is_active: z.boolean(),
});

export const departmentListSchema = z.object({
  total: z.number().int().nonnegative(),
  departments: z.array(departmentSchema),
});

// No preprocess/transform/default() here on purpose -- see request's
// createSchema for why: it would give the schema's input/output types
// different shapes, which zodResolver can't reconcile with a single
// useForm<T>() type parameter.
export const departmentCreateSchema = z.object({
  name: z
    .string()
    .min(1, "Birim adı zorunludur")
    .max(100, "Birim adı en fazla 100 karakter olabilir"),
  description: z.string().max(500, "Açıklama en fazla 500 karakter olabilir").nullable().optional(),
  is_active: z.boolean(),
});

export const departmentUpdateSchema = departmentCreateSchema.partial();

export type Department = z.infer<typeof departmentSchema>;
export type DepartmentList = z.infer<typeof departmentListSchema>;
export type DepartmentCreate = z.infer<typeof departmentCreateSchema>;
export type DepartmentUpdate = z.infer<typeof departmentUpdateSchema>;