import { z } from "zod";

export const CreateProjectSchema = z.object({
  name: z.string('Name is required').min(1, 'Name is required').max(20, 'Name is too long'),
  description: z.string('Description is required').min(1, 'Description is required').max(100, 'Description is too long'),
});