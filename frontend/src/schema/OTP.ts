import {z} from "zod";

export const OTPSchema = z.object({
    code: z.string().min(6, {
      message: "Your one-time password must be 6 characters.",
    }).regex(/^\d{6}$/, {
      message: "OTP must be a 6-digit number",
    }),
  })