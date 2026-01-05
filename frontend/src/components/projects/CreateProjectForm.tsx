interface CreateProjectFormProps {
  onProjectCreated: () => void;
}

import { useState } from "react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Check, ChevronsUpDown } from "lucide-react";
import { CreateTaskSchema } from "@/schema/CreateTask";
import useWorkspace from "@/hooks/useWorkspace";
import { Skeleton } from "../ui/skeleton";
import { useCreateProjectMutation } from "@/redux/services/project/project-api";
import { AppError } from "@/types/AppError";
import Loader from "../common/Loader";
import { useAppSelector } from "@/hooks/reduxHook";
import { CreateProjectSchema } from "@/schema/CreateProject";

export default function CreateProjectForm({
  onProjectCreated,
}: CreateProjectFormProps) {
  const form = useForm<z.infer<typeof CreateProjectSchema>>({
    resolver: zodResolver(CreateProjectSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });
  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const [createProject, { isLoading }] = useCreateProjectMutation();

  async function onSubmit(values: z.infer<typeof CreateProjectSchema>) {
    try {
      await createProject({
        ...values,
        workspaceId: selectedWorkspace?._id!,
      }).unwrap();
      toast.success("Project created successfully", {
        description: new Date().toLocaleTimeString(),
      });
      form.reset();
      onProjectCreated();
    } catch (error) {
      console.log("error", error);
      console.log("error", (error as AppError).data?.message);
      const errMsg = (error as AppError).data?.message;
      toast.error(errMsg, {
        description: new Date().toLocaleTimeString(),
      });
    }
  }
  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-8 max-w-3xl mx-auto py-10 w-full"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="shadcn" type="" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Placeholder"
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          className="ml-auto"
          variant={isLoading ? "outline" : "default"}
        >
          {isLoading ? <Loader /> : "Create Project"}
        </Button>
      </form>
    </Form>
  );
}
