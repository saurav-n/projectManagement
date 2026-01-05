"use client";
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
import { Task } from "@/redux/services/task/task-model";

const formSchema = z.object({
  name: z.string().min(1),
  description: z.string(),
  dueDate: z.coerce.date(),
  projectId: z.string(),
  assigneeId: z.string(),
});
import { CreateTaskSchema } from "@/schema/CreateTask";
import useWorkspace from "@/hooks/useWorkspace";
import { Skeleton } from "../ui/skeleton";
import {
  useCreateTaskMutation,
  useUpdateTaskMutation,
} from "@/redux/services/task/task-api";
import { AppError } from "@/types/AppError";
import Loader from "../common/Loader";
import { useAppSelector } from "@/hooks/reduxHook";
import { useAuth } from "@/context/AuthContext";
import { UpdateTaskSchema } from "@/schema/UpdateTask";

interface CreateTaskFormProps {
  onTaskCreated: () => void;
  task: Task;
}

export default function UpdateTaskForm({
  onTaskCreated,
  task,
}: CreateTaskFormProps) {
  const { user } = useAuth();
  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const [updateTask, { isLoading }] = useUpdateTaskMutation();
  const { workspaceInfoData, isWorkspaceInfoLoading, isWorkspaceInfoError } =
    useWorkspace();
  const form = useForm<z.infer<typeof UpdateTaskSchema>>({
    resolver: zodResolver(UpdateTaskSchema),
    defaultValues: {
      dueDate: new Date(task.dueDate),
      name: task.name,
      description: task.description,
      assigneeId: task.assignee,
      projectId: task.project,
    },
  });

  async function onSubmit(values: z.infer<typeof UpdateTaskSchema>) {
    try {
      await updateTask({
        ...values,
        dueDate: values.dueDate.toISOString().split("T")[0],
        taskId: task._id,
      }).unwrap();
      toast.success("Task updated successfully", {
        description: new Date().toLocaleTimeString(),
      });
      form.reset();
      onTaskCreated();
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
        <FormField
          control={form.control}
          name="dueDate"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Due Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-[240px] pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? (
                        format(field.value, "PPP")
                      ) : (
                        <span>Pick a date</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        {isWorkspaceInfoLoading && (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-8 w-1/3" />
          </div>
        )}
        {!isWorkspaceInfoLoading && workspaceInfoData && (
          <FormField
            control={form.control}
            name="projectId"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Project</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant="outline"
                        role="combobox"
                        className={cn(
                          "w-[200px] justify-between",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value
                          ? workspaceInfoData.data.workspace.projects.find(
                              (project) => project._id === field.value
                            )?.name
                          : "Select project"}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-[200px] p-0">
                    <Command>
                      <CommandInput placeholder="Search project..." />
                      <CommandList>
                        <CommandEmpty>No project found.</CommandEmpty>
                        <CommandGroup>
                          {workspaceInfoData.data.workspace.projects.map(
                            (project) => (
                              <CommandItem
                                value={project.name}
                                key={project._id}
                                onSelect={() => {
                                  form.setValue("projectId", project._id);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    project._id === field.value
                                      ? "opacity-100"
                                      : "opacity-0"
                                  )}
                                />
                                {project.name}
                              </CommandItem>
                            )
                          )}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        {isWorkspaceInfoLoading && (
          <div className="flex flex-col gap-2 w-full">
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-8 w-1/3" />
          </div>
        )}
        {!isWorkspaceInfoLoading && workspaceInfoData && (
          <FormField
            control={form.control}
            name="assigneeId"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Assignee</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant="outline"
                        role="combobox"
                        className={cn(
                          "w-[200px] justify-between",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value
                          ? `${
                              [
                                {
                                  userId:
                                    workspaceInfoData.data.workspace.ownerInfo
                                      ._id,
                                  role: "owner",
                                  userName:
                                    workspaceInfoData.data.workspace.ownerInfo
                                      .userName,
                                  _id: workspaceInfoData.data.workspace
                                    .ownerInfo._id,
                                },
                                ...workspaceInfoData.data.workspace.members
                              ].find((member) => member.userId === field.value)
                                ?.userName
                            } ${field.value === user?._id ? "(You)" : ""}`
                          : "Select assignee"}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-[200px] p-0">
                    <Command>
                      <CommandInput placeholder="Search task..." />
                      <CommandList>
                        <CommandEmpty>No language found.</CommandEmpty>
                        <CommandGroup>
                          {[
                            {
                              userId:
                                workspaceInfoData.data.workspace.ownerInfo._id,
                              role: "owner",
                              userName:
                                workspaceInfoData.data.workspace.ownerInfo
                                  .userName,
                              _id: workspaceInfoData.data.workspace.ownerInfo
                                ._id,
                            },
                            ...workspaceInfoData.data.workspace.members.filter(
                              (member) => member.role === "member" || member.userId===field.value
                            ),
                          ].map((member) => (
                            <CommandItem
                              value={member.userName}
                              key={member.userId}
                              disabled={member.role === "guest"}
                              onSelect={() => {
                                form.setValue("assigneeId", member.userId);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  member.userId === field.value
                                    ? "opacity-100"
                                    : "opacity-0"
                                )}
                              />
                              {`${member.userName} ${
                                member.userId === user?._id ? "(You)" : ""
                              }`}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>

                <FormMessage />
              </FormItem>
            )}
          />
        )}
        <Button
          type="submit"
          className="ml-auto"
          variant={isLoading ? "outline" : "default"}
        >
          {isLoading ? <Loader /> : "Save Changes"}
        </Button>
      </form>
    </Form>
  );
}
