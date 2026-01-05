import { z } from "zod";

export const UpdateTaskSchema = z.object({
  name: z.string('Title is required').trim().min(1,'Title is required').max(100,'Title is too long'),
  description: z.string('Description is required').trim().min(1,'Description is required').max(1000,'Description is too long'),
  dueDate: z.date(),
  assigneeId: z.string('Assignee is required').trim().min(1),
  projectId: z.string('Project is required').trim().min(1),
});