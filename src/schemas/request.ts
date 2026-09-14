import { z } from "zod";

// Single source of truth for request shapes; the types in src/types/request.ts
// are inferred from these. Constraints mirror the backend Field() definitions.

// Mirrors the backend's generate_tracking_code: "TR-" plus 10 characters drawn
// from a 32-symbol alphabet with I/O/0/1 left out.
const TRACKING_CODE_PATTERN = /^TR-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{10}$/;

export const requestSchema = z.object({
  // The backend generates UUIDv7 keys, so the version is worth asserting
  id: z.uuidv7(),
  user_id: z.string().nullable(),
  guest_name: z.string().max(200).nullable(),
  guest_email: z.email().max(255).nullable(),
  request_type_id: z.string().nullable(),
  request_category_id: z.string().nullable(),
  department_id: z.string().nullable(),
  description: z.string().max(5000),
  is_anonymous: z.boolean(),
  neighbourhood: z.string().max(150).nullable(),
  street: z.string().max(150).nullable(),
  priority_score: z.number(),
  is_spam: z.boolean(),
  is_suspicious: z.boolean(),
  review_status: z.enum(["onay bekliyor", "onaylandı", "onaylanmadı"]),
  resolution_status: z.enum(["devam ediyor", "çözüldü", "çözülemedi"]),
  resolution_description: z.string().nullable(),
  tracking_code: z.string().regex(TRACKING_CODE_PATTERN),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }).nullable(),
});

// GET /request/ returns an envelope, not a bare array
export const requestListSchema = z.object({
  total: z.number().int().nonnegative(),
  requests: z.array(requestSchema),
});

// Written from scratch rather than derived from requestSchema: several
// response fields (tracking_code, priority_score, is_spam, is_suspicious,
// review_status, resolution_status, resolution_description) are server-owned
// and never accepted on create.
//
// No preprocess/transform/default() here on purpose: those give a schema's
// input type a different shape than its output type, which zodResolver then
// can't reconcile with a single `useForm<RequestCreate>()` type parameter.
// An untouched MUI TextField submits "" rather than null, so the string
// fields below accept "" as valid input; the request-form section converts
// "" to null before it reaches the API (see request-form-section.tsx).
export const requestCreateSchema = z
  .object({
    user_id: z.string().nullable().optional(),
    guest_name: z.string().max(200, "Ad soyad en fazla 200 karakter olabilir").nullable().optional(),
    guest_email: z
      .string()
      .max(255, "E-posta en fazla 255 karakter olabilir")
      .refine((val) => val === "" || z.email().safeParse(val).success, {
        message: "Geçerli bir e-posta adresi girin",
      })
      .nullable()
      .optional(),
    request_type_id: z.string().nullable().optional(),
    request_category_id: z.string().nullable().optional(),
    department_id: z.string().nullable().optional(),
    description: z
      .string()
      .min(1, "Açıklama zorunludur")
      .max(5000, "Açıklama en fazla 5000 karakter olabilir"),
    // Default lives in useRequestForm's defaultValues, not here -- mirrors
    // how userCreateSchema leaves is_active undefaulted for the same reason.
    is_anonymous: z.boolean(),
    neighbourhood: z.string().max(150, "Mahalle en fazla 150 karakter olabilir").nullable().optional(),
    street: z.string().max(150, "Sokak en fazla 150 karakter olabilir").nullable().optional(),
  })
  // Mirrors the backend's guest-contact-required rule: a request needs some
  // way to reach the requester when it isn't tied to a logged-in user.
  .superRefine((data, ctx) => {
    const hasContact = Boolean(data.user_id) || Boolean(data.guest_name) || Boolean(data.guest_email);
    if (!hasContact) {
      const message = "Ad soyad veya e-posta adresinizden en az birini girin.";
      ctx.addIssue({ code: "custom", message, path: ["guest_name"] });
      ctx.addIssue({ code: "custom", message, path: ["guest_email"] });
    }
  });

export type Request = z.infer<typeof requestSchema>;
export type RequestList = z.infer<typeof requestListSchema>;
export type RequestCreate = z.infer<typeof requestCreateSchema>;
