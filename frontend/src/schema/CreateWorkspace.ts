import z from "zod";

const ACCEPTED_TYPES = ["image/png", "image/jpeg"];

const fileSchema = z
  .instanceof(File, {
    message: "Please upload a file.", // 👈 Message shown if file is missing or not a File
  })
  .refine((file) => file.size > 0, {
    message: "Uploaded file is empty.",
  })
  .refine((file) => file.size <= 5 * 1024 * 1024, {
    message: "File size must be under 5MB.",
  })
  .refine((file) => ACCEPTED_TYPES.includes(file.type), {
    message: "Only PNG or JPEG images are allowed",
  });

export const CreateWorkspaceSchema = z.object({
  name: z.string("Name is required").trim().min(1,'Name is required'),
  description: z.string("Description is required").trim().min(1,'Description is required'),
  avatar: fileSchema.nullable()
});
