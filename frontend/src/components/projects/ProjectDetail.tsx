"use client";

import { use, useEffect, useState } from "react";
import BackButton from "../common/BackButton";
import { ChevronLeft, Loader, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useForm } from "react-hook-form";
import { CreateProjectSchema } from "@/schema/CreateProject";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useGetProjectQuery } from "@/redux/services/project/project-api";
import z, { set } from "zod";
import { useParams } from "next/navigation";
import { useUpdateProjectMutation } from "@/redux/services/project/project-api";
import { AppError } from "@/types/AppError";
import { toast } from "sonner";
import { Skeleton } from "../ui/skeleton";
import FormLoader from "../common/Loader";
import DeleteAlert from "../common/DeleteAlert";
import { useDeleteProjectMutation } from "@/redux/services/project/project-api";
import { setWorkspaceInfoModified } from "@/redux/features/workspace-slice";
import { useAppDispatch, useAppSelector } from "@/hooks/reduxHook";
import { useRouter } from "next/navigation";
import { useGetWorkSpaceTasksQuery } from "@/redux/services/task/task-api";
import { useGetProjectMembersQuery } from "@/redux/services/project/project-api";
import { useDeleteProjectMemberMutation } from "@/redux/services/project/project-api";
import { useAddProjectMemberMutation } from "@/redux/services/project/project-api";
import useWorkspace from "@/hooks/useWorkspace";
import { se } from "date-fns/locale";
import { useAuth } from "@/context/AuthContext";

interface Task {
  id: string;
  title: string;
  completed: boolean;
}

interface Member {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  inProject: boolean;
}

const initialTasks: Task[] = [
  { id: "1", title: "Setup project structure", completed: true },
  { id: "2", title: "Design user interface", completed: false },
  { id: "3", title: "Implement authentication", completed: false },
];

const allMembers: Member[] = [
  { id: "1", name: "John Doe", email: "john@example.com", inProject: true },
  { id: "2", name: "Jane Smith", email: "jane@example.com", inProject: true },
  { id: "3", name: "Bob Johnson", email: "bob@example.com", inProject: false },
  {
    id: "4",
    name: "Alice Williams",
    email: "alice@example.com",
    inProject: false,
  },
  {
    id: "5",
    name: "Charlie Brown",
    email: "charlie@example.com",
    inProject: false,
  },
];

const getInitials = (name: string) => {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();
};

export function ProjectDetail() {
  const {user}=useAuth()
  const { projectId } = useParams();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const [isDeleteProjectOpen, setIsDeleteProjectOpen] = useState(false);
  console.log("projectId", projectId);
  const { workspaceInfoData } = useWorkspace();
  const {
    data: projectData,
    isLoading: isProjectLoading,
    isError: isProjectError,
  } = useGetProjectQuery({
    projectId: projectId?.toString() ?? "",
  });
  const [addProjectMember, { isLoading: isAddingProjectMember }] =
    useAddProjectMemberMutation();
  const [deleteProject, { isLoading: isDeletingProject }] =
    useDeleteProjectMutation();
  const [updateProject, { isLoading: isUpdatingProject }] =
    useUpdateProjectMutation();
  const {
    data: membersData,
    isLoading: isMembersLoading,
    isError: isMembersError,
  } = useGetProjectMembersQuery({
    projectId: projectId?.toString() ?? "",
  });

  console.log("workspaceInfoData", workspaceInfoData);
  async function onSubmit(values: z.infer<typeof CreateProjectSchema>) {
    try {
      await updateProject({
        ...values,
        projectId: projectId?.toString() ?? "",
      }).unwrap();
      toast.success("Project updated successfully", {
        description: new Date().toLocaleTimeString(),
      });
      form.reset();
    } catch (error) {
      console.log("error", error);
      console.log("error", (error as AppError).data?.message);
      const errMsg = (error as AppError).data?.message;
      toast.error(errMsg, {
        description: new Date().toLocaleTimeString(),
      });
    }
  }

  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [members, setMembers] = useState<Member[]>(allMembers);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isMemberDialogOpen, setIsMemberDialogOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [availableMembers, setAvailableMembers] = useState<
    {
      _id: string;
      email: string;
      userName: string;
    }[]
  >([]);
  const form = useForm<z.infer<typeof CreateProjectSchema>>({
    resolver: zodResolver(CreateProjectSchema),
    defaultValues: {
      name: projectData?.data?.project?.name ?? "",
      description: projectData?.data?.project?.description ?? "",
    },
  });

  const handleAddTask = () => {
    if (newTaskTitle.trim()) {
      setTasks([
        ...tasks,
        {
          id: Date.now().toString(),
          title: newTaskTitle,
          completed: false,
        },
      ]);
      setNewTaskTitle("");
      setIsTaskDialogOpen(false);
    }
  };

  const handleAddMembers = async () => {
    try {
      await addProjectMember({
        projectId: projectId?.toString() ?? "",
        members: selectedMembers,
      }).unwrap();
      setIsMemberDialogOpen(false);
      setSelectedMembers([]);
      toast.success("Members added successfully", {
        description: new Date().toLocaleTimeString(),
      });
    } catch (error) {
      const errMsg = (error as AppError)?.data?.message ?? "";
      toast.error(errMsg, {
        description: new Date().toLocaleTimeString(),
      });
    }
  };

  const handleDeleteProject = async () => {
    try {
      await deleteProject(projectId?.toString() ?? "").unwrap();
      toast.success("Project deleted successfully", {
        description: new Date().toLocaleTimeString(),
      });
      setIsDeleteProjectOpen(false);
    } catch (error) {
      const errMsg = (error as AppError)?.data?.message ?? "";
      toast.error(errMsg, {
        description: new Date().toLocaleTimeString(),
      });
    }
  };

  useEffect(() => {
    if (projectData) {
      form.setValue("name", projectData.data?.project.name ?? "");
      form.setValue("description", projectData.data?.project.description ?? "");
    }
  }, [projectData]);

  useEffect(() => {
    if (workspaceInfoData && membersData) {
      setAvailableMembers(
        workspaceInfoData.data.workspace.members
          .filter(
            (m: any) =>
              !membersData.data.members.some(
                (member: any) => member._id === m.userId
              )
          )
          .map((m: any) => {
            return {
              _id: m.userId,
              email: m.email,
              userName: m.userName,
            };
          })
      );
    }
  }, [membersData, workspaceInfoData]);

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        {!isProjectError && isProjectLoading && (
          <Skeleton className="rounded-lg h-12 w-48" />
        )}
        {!isProjectError && !isProjectLoading && (
          <div className="flex flex-wrap gap-y-4 items-center justify-between">
            <div className="flex items-center gap-4">
              <BackButton />
              <h1 className="text-2xl font-semibold">
                {projectData?.data?.project?.name}
              </h1>
            </div>
            <Dialog
              open={isDeleteProjectOpen}
              onOpenChange={setIsDeleteProjectOpen}
            >
              <DialogTrigger disabled={isDeletingProject || isUpdatingProject || (projectData?.data?.project?.owner!==user?._id && !selectedWorkspace?.isOwner)}>
                <Button
                  disabled={isDeletingProject || isUpdatingProject || (projectData?.data?.project?.owner!==user?._id && !selectedWorkspace?.isOwner)}
                  variant={"destructive"}
                  // disabled={roleData?.data?.role !== "owner"}
                >
                  Delete Workspace
                </Button>
              </DialogTrigger>
              <DeleteAlert
                isDeleting={isDeletingProject}
                onDelete={() => {
                  handleDeleteProject();
                  dispatch(setWorkspaceInfoModified(true));
                  router.push("/");
                }}
                isOpen={isDeleteProjectOpen}
                onCancel={() => {
                  setIsDeleteProjectOpen(false);
                }}
              />
            </Dialog>
          </div>
        )}

        <div className="border-t border-border" />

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
                    <Input
                      placeholder="shadcn"
                      type=""
                      {...field}
                      className="bg-background border-border rounded-[1.25rem] px-4 py-6 text-foreground"
                    />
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
                      className="bg-background border-border rounded-[1.25rem] px-4 py-4 text-foreground min-h-[120px] resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              //className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-[1.25rem] px-8"
              variant={isUpdatingProject ? "outline" : "default"}
            >
              {isUpdatingProject ? <FormLoader /> : "Save changes"}
            </Button>
          </form>
        </Form>

        {/* Name Field */}

        <div className="border-t border-border" />

        {/* Tasks and Members Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Members Accordion */}
          <div>
            {!isMembersError && isMembersLoading && (
              <div className="space-y-2">
                <Skeleton className="rounded-lg h-12 w-48" />
                <Skeleton className="rounded-lg h-12 w-48" />
              </div>
            )}
            {!isMembersError && !isMembersLoading && membersData && (
              <Accordion type="single" collapsible defaultValue="members">
                <AccordionItem value="members" className="border-border">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center justify-between w-full pr-2">
                      <span className="text-lg font-semibold">
                        Project Members
                      </span>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 rounded-full hover:bg-secondary"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsMemberDialogOpen(true);
                        }}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="max-h-[400px] overflow-y-auto thin-scrollbar space-y-2 pr-2">
                      {membersData.data.members.length === 0 ? (
                        <p className="text-sm text-muted-foreground py-4 text-center">
                          No members yet. Click + to add one.
                        </p>
                      ) : (
                        membersData.data.members.map((member) => (
                          <ProjectMemberCard member={member} />
                        ))
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            )}
          </div>
        </div>
      </div>

      {/* Add Members Dialog */}
      <Dialog open={isMemberDialogOpen} onOpenChange={setIsMemberDialogOpen}>
        <DialogContent className="sm:max-w-[500px] bg-popover text-popover-foreground border-border">
          <DialogHeader>
            <DialogTitle>Add Project Members</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Select members to add to this project.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[400px] overflow-y-auto thin-scrollbar space-y-2 py-4">
            {availableMembers.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                All available members are already in this project.
              </p>
            ) : (
              availableMembers.map((member) => (
                <div
                  key={member._id}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent transition-colors"
                >
                  <Checkbox
                    id={`member-${member._id}`}
                    checked={selectedMembers.includes(member._id)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setSelectedMembers([...selectedMembers, member._id]);
                      } else {
                        setSelectedMembers(
                          selectedMembers.filter((id) => id !== member._id)
                        );
                      }
                    }}
                    className="border-border"
                  />
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                      {getInitials(member.userName)}
                    </AvatarFallback>
                  </Avatar>
                  <Label
                    htmlFor={`member-${member._id}`}
                    className="flex-1 cursor-pointer"
                  >
                    <p className="text-sm font-medium">{member.userName}</p>
                    <p className="text-xs text-muted-foreground">
                      {member.email}
                    </p>
                  </Label>
                </div>
              ))
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsMemberDialogOpen(false);
                setSelectedMembers([]);
              }}
              className="border-border"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddMembers}
              disabled={selectedMembers.length === 0}
              variant={isAddingProjectMember ? "outline" : "default"}
            >
              {!isAddingProjectMember &&
                `Add Members (${selectedMembers.length})`}
              {isAddingProjectMember && (
                <Loader className="h-4 w-4 animate-spin" />
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ProjectMemberCard({
  member,
}: {
  member: {
    _id: string;
    email: string;
    userName: string;
  };
}) {
  const { projectId } = useParams();
  const [deleteProjectMember, { isLoading: isDeletingProjectMember }] =
    useDeleteProjectMemberMutation();
  const handleDeleteProjectMember = async () => {
    try {
      await deleteProjectMember({
        projectId: projectId?.toString() ?? "",
        memberId: member._id,
      }).unwrap();
      toast.success("Member deleted successfully", {
        description: new Date().toLocaleString(),
      });
    } catch (error) {
      console.log(error);
      const errMsg = (error as AppError)?.data?.message ?? "";
      toast.error(errMsg, {
        description: new Date().toLocaleString(),
      });
    }
  };
  return (
    <div
      key={member._id}
      className="flex items-center gap-3 p-3 rounded-lg bg-card border border-border hover:bg-accent transition-colors group"
    >
      <Avatar className="h-8 w-8">
        <AvatarFallback className="bg-primary text-primary-foreground text-xs">
          {getInitials(member.userName)}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-card-foreground truncate">
          {member.userName}
        </p>
        <p className="text-xs text-muted-foreground truncate">{member.email}</p>
      </div>
      <Button
        size="icon"
        variant="ghost"
        className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/10 hover:text-destructive"
        onClick={() => {
          handleDeleteProjectMember();
        }}
      >
        {isDeletingProjectMember && <Loader className="h-4 w-4 animate-spin" />}
        {!isDeletingProjectMember && <Trash2 className="h-3 w-3" />}
      </Button>
    </div>
  );
}
