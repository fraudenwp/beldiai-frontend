import { z } from "zod";

export const departmentStaffSchema = z.object({
  id: z.uuidv7(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }).nullable(),
  department_id: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  email: z.string(),
  phone: z.string().nullable(),
  is_active: z.boolean(),
});

export const departmentStaffListSchema = z.object({
  total: z.number().int().nonnegative(),
  staff: z.array(departmentStaffSchema),
});

// Password min-length (8) mirrors the backend's DepartmentStaffCreate.password
// rule -- the client rejects a too-short password before it ever reaches the
// server, same reasoning as the citizen registration form (schemas/auth.ts).
export const departmentStaffCreateSchema = z
  .object({
    department_id: z.string().min(1, "Birim seçimi zorunludur"),
    first_name: z.string().min(1, "Ad zorunludur").max(100),
    last_name: z.string().min(1, "Soyad zorunludur").max(100),
    email: z.email("Geçerli bir e-posta adresi girin").max(255),
    phone: z.string().max(10, "Telefon en fazla 10 karakter olabilir").nullable().optional(),
    is_active: z.boolean(),
    password: z.string().min(8, "Parola en az 8 karakter olmalı").max(128),
    passwordConfirm: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: "Parolalar eşleşmiyor",
    path: ["passwordConfirm"],
  });

// Update never carries a password field -- there is no endpoint to change
// a staff member's own password from the management screen (out of scope
// per the issue; that would be a self-service "change my password" flow).
export const departmentStaffUpdateSchema = z.object({
  department_id: z.string().min(1).optional(),
  first_name: z.string().max(100).optional(),
  last_name: z.string().max(100).optional(),
  email: z.string().email().max(255).optional(),
  phone: z.string().max(10).nullable().optional(),
  is_active: z.boolean().optional(),
});

export type DepartmentStaff = z.infer<typeof departmentStaffSchema>;
export type DepartmentStaffList = z.infer<typeof departmentStaffListSchema>;
export type DepartmentStaffCreate = z.infer<typeof departmentStaffCreateSchema>;
export type DepartmentStaffUpdate = z.infer<typeof departmentStaffUpdateSchema>;