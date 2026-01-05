"use client";
interface CreateTaskFormProps {
  onTaskCreated: () => void;
}
import { useEffect, useState } from "react";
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
import { useAuth } from "@/context/AuthContext";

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
import { useCreateTaskMutation } from "@/redux/services/task/task-api";
import { AppError } from "@/types/AppError";
import Loader from "../common/Loader";
import { useAppSelector } from "@/hooks/reduxHook";
import { useGetProjectMembersQuery } from "@/redux/services/project/project-api";
export default function CreateTaskForm({ onTaskCreated }: CreateTaskFormProps) {
  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const [createTask, { isLoading }] = useCreateTaskMutation();
  const { workspaceInfoData, isWorkspaceInfoLoading, isWorkspaceInfoError } =
    useWorkspace();
  const form = useForm<z.infer<typeof CreateTaskSchema>>({
    resolver: zodResolver(CreateTaskSchema),
    defaultValues: {
      dueDate: new Date(),
    },
  });
  const { user } = useAuth();
  const projectId = form.watch("projectId");
  const {data:membersData,isLoading:isMembersLoading,isError:isMembersError} = useGetProjectMembersQuery({
    projectId
  })

  async function onSubmit(values: z.infer<typeof CreateTaskSchema>) {
    try {
      await createTask({
        ...values,
        dueDate: values.dueDate.toISOString().split("T")[0],
        workspaceId: selectedWorkspace?._id!,
      }).unwrap();
      toast.success("Task created successfully", {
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
                  <PopoverTrigger asChild disabled={!projectId}>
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
                          ? `${[
                              {
                                userId:
                                  workspaceInfoData.data.workspace.ownerInfo
                                    ._id,
                                role: "owner",
                                userName:
                                  workspaceInfoData.data.workspace.ownerInfo
                                    .userName,
                                _id: workspaceInfoData.data.workspace.ownerInfo
                                  ._id,
                              },
                              ...workspaceInfoData.data.workspace.members.filter(
                                (member) => member.role === "member"
                              ),
                            ].find((member) => member.userId === field.value)
                              ?.userName} ${
                              field.value === user?._id ? "(You)" : ""
                            }`
                          : form.getValues('projectId') ? "Select assignee" : "Select project first"}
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
                          {!isMembersError && isLoading && <CommandEmpty>Loading...</CommandEmpty>}
                          {!isMembersError && !isLoading && membersData?.data.members.length === 0 && <CommandEmpty>No members found.</CommandEmpty>}
                          {!isMembersError && !isLoading && membersData?.data.members.map((member) => (
                            <CommandItem
                              value={member.userName}
                              key={member._id}
                              onSelect={() => {
                                form.setValue("assigneeId", member._id);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  member._id === field.value
                                    ? "opacity-100"
                                    : "opacity-0"
                                )}
                              />
                              {`${member.userName} ${
                                member._id === user?._id ? "(You)" : ""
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
          {isLoading ? <Loader /> : "Create Task"}
        </Button>
      </form>
    </Form>
  );
}
