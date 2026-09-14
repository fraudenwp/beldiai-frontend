import { z } from "zod";

const historyBaseFields = {
  id: z.uuidv7(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }).nullable(),
  request_id: z.string(),
  changed_by_staff_id: z.string().nullable(),
  changed_by_administrator_id: z.string().nullable(),
};

export const reviewStatusHistorySchema = z.object({
  ...historyBaseFields,
  status: z.enum(["onay bekliyor", "onaylandı", "onaylanmadı"]),
});

export const resolutionStatusHistorySchema = z.object({
  ...historyBaseFields,
  status: z.enum(["devam ediyor", "çözüldü", "çözülemedi"]),
});

export const departmentAssignmentHistorySchema = z.object({
  ...historyBaseFields,
  department_id: z.string(),
});

export const combinedHistorySchema = z.object({
  review_status_histories: z.array(reviewStatusHistorySchema),
  resolution_status_histories: z.array(resolutionStatusHistorySchema),
  department_assignment_histories: z.array(departmentAssignmentHistorySchema),
});

export type ReviewStatusHistory = z.infer<typeof reviewStatusHistorySchema>;
export type ResolutionStatusHistory = z.infer<typeof resolutionStatusHistorySchema>;
export type DepartmentAssignmentHistory = z.infer<typeof departmentAssignmentHistorySchema>;
export type CombinedHistory = z.infer<typeof combinedHistorySchema>;
