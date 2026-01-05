import { z } from "zod";

export const ResetPasswordSchema = z.object({
  newPassword: z.string(),
  confirmNewPassword: z.string(),
}).superRefine(({ newPassword, confirmNewPassword }, ctx) => {
    if (newPassword !== confirmNewPassword) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["confirmNewPassword"],
            message: "Passwords do not match",
        });
    }
});