"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Settings } from "lucide-react";
import { StatsCard } from "@/components/common/stats-card";
import { TaskCard } from "@/components/common/task-card";
import { ProjectCard } from "@/components/common/project-card";
import { PersonCard } from "@/components/common/person-card";
import { MeetingCard } from "@/components/common/meeting-card";
import useWorkspace from "@/hooks/useWorkspace";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import CreateTaskForm from "@/components/task/CreateTaskForm";
import { toast } from "sonner";
import { use, useEffect, useRef, useState } from "react";
import { setWorkspaceInfoModified } from "@/redux/features/workspace-slice";
import { useAppDispatch, useAppSelector } from "@/hooks/reduxHook";
import { useAuth } from "@/context/AuthContext";
import { useGetUserRoleQuery } from "@/redux/services/workspace/workspace-api";
import CreateProjectForm from "@/components/projects/CreateProjectForm";
import { CustomTooltip } from "@/components/common/CustomTooltip";
import { WorkspaceMember } from "@/redux/services/workspace/workspace-model";
import { useRemoveMemberMutation } from "@/redux/services/workspace/workspace-api";
import { AppError } from "@/types/AppError";
import { setSelectedProject } from "@/redux/features/project-slice";
export default function Home() {
  const { user } = useAuth();
  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const [workSpaceMmbers, setWorkSpaceMmbers] = useState<WorkspaceMember[]>([]);
  const prevWorkspaceMemberRef = useRef<WorkspaceMember[]>([]);
  const deletedMembersRef = useRef<WorkspaceMember>(null);
  const deleteMemberTimerRef = useRef<NodeJS.Timeout>(null);
  const [removeMember, { isLoading: isRemovingMember }] =
    useRemoveMemberMutation();
  const { data: roleData, refetch: refetchRoleData } = useGetUserRoleQuery(
    {
      workspaceId: selectedWorkspace?._id ?? "",
      userId: user?._id ?? "",
    },
    {
      skip: !selectedWorkspace?._id || !user?._id,
    }
  );

  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);
  const dispatch = useAppDispatch();
  const { workspaceInfoData, isWorkspaceInfoLoading, isWorkspaceInfoError } =
    useWorkspace();
  console.log("workspaceInfoData", workspaceInfoData);

  

  const meetings = [
    { title: "Team Standup", time: "10:00 AM", participants: 5 },
    { title: "Design Review", time: "2:00 PM", participants: 3 },
  ];

  const handleMemberDeleted = (member: WorkspaceMember) => {
    deletedMembersRef.current = member;
    prevWorkspaceMemberRef.current = workSpaceMmbers;

    setWorkSpaceMmbers(
      workSpaceMmbers.filter((m) => m.userId !== member.userId)
    );
    toast.success("Member deleted successfully", {
      description: new Date().toLocaleString(),
      duration: 5000,
      action: {
        label: "Undo",
        onClick: () => {
          setWorkSpaceMmbers(prevWorkspaceMemberRef.current);
          if (deleteMemberTimerRef.current) {
            clearTimeout(deleteMemberTimerRef.current);
          }
        },
      },
      actionButtonStyle: {},
    });

    deleteMemberTimerRef.current = setTimeout(async () => {
      console.log("deleting member", member);
      try {
        await removeMember({
          workspaceId: selectedWorkspace?._id ?? "",
          memberId: member.userId,
        }).unwrap();
      } catch (error) {
        console.log(error);
        const errMsg = (error as AppError).data?.message ?? "";
        toast.error(errMsg, {
          description: new Date().toLocaleString(),
        });
        setWorkSpaceMmbers(prevWorkspaceMemberRef.current);
      } finally {
        if (deleteMemberTimerRef?.current)
          clearTimeout(deleteMemberTimerRef?.current!);
        deletedMembersRef.current = null;
        prevWorkspaceMemberRef.current = [];
      }
    }, 5000);
  };

  useEffect(() => {
    if (workspaceInfoData) {
      setWorkSpaceMmbers([
        {
          userId: workspaceInfoData.data.workspace.ownerInfo._id,
          userName: workspaceInfoData.data.workspace.ownerInfo.userName,
          id: workspaceInfoData.data.workspace.ownerInfo._id,
          role:'owner'
        },
        ...workspaceInfoData.data.workspace.members,
      ]);
      dispatch(setSelectedProject(workspaceInfoData.data.workspace.projects[0]));
    }
  }, [workspaceInfoData]);

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Header */}
      <header className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Home</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Monitor all of your projects and tasks here
          </p>
        </div>
      </header>

      {/* Stats Grid */}
      {isWorkspaceInfoLoading && <p>Loading...</p>}

      {!isWorkspaceInfoLoading &&
        workspaceInfoData &&
        !isWorkspaceInfoError && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <StatsCard
                label="Total Projects"
                value={workspaceInfoData.data.workspace.totalProjects}
              />
              <StatsCard
                label="Total Tasks"
                value={workspaceInfoData.data.workspace.totalTasks}
              />
              <StatsCard
                label="Completed Tasks"
                value={workspaceInfoData.data.workspace.completedTasks}
              />
              <StatsCard
                label="Overdue Tasks"
                value={workspaceInfoData.data.workspace.overDueTasks}
              />
              <StatsCard
                label="Ongoing Tasks"
                value={
                  workspaceInfoData.data.workspace.onGoingTasks?.length ?? 0
                }
              />
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Assigned Tasks */}
              <Card className="shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between pb-4">
                  <CardTitle className="text-lg font-semibold">
                    On Going Tasks
                  </CardTitle>
                  <Dialog
                    open={isCreateTaskOpen}
                    onOpenChange={setIsCreateTaskOpen}
                  >
                    <DialogTrigger
                      disabled={roleData?.data?.role === "guest"}
                      className="cursor-pointer"
                    >
                      <CustomTooltip
                        content={
                          roleData?.data?.role === "guest"
                            ? "Guest is not allowed to create task"
                            : "Create a new task"
                        }
                        position="top"
                      >
                        <Plus
                          className={`h-4 w-4 ${
                            roleData?.data?.role === "guest"
                              ? "text-muted-foreground"
                              : ""
                          }`}
                        />
                      </CustomTooltip>
                    </DialogTrigger>
                    <DialogContent className="max-h-screen overflow-y-auto thin-scrollbar">
                      <DialogHeader>
                        <DialogTitle>Create Task</DialogTitle>
                        <DialogDescription>Create a new task</DialogDescription>
                      </DialogHeader>
                      <CreateTaskForm
                        onTaskCreated={() => {
                          setIsCreateTaskOpen(false);
                          dispatch(setWorkspaceInfoModified(true));
                        }}
                      />
                    </DialogContent>
                  </Dialog>
                </CardHeader>
                <CardContent className="space-y-3 max-h-[400px] overflow-y-scroll thin-scrollbar">
                  {(workspaceInfoData.data.workspace.onGoingTasks ?? []).map(
                    (task, index) => (
                      <TaskCard
                        key={task._id}
                        title={task.name}
                        project={task.projectName}
                        days={task.daysRemaining}
                      />
                    )
                  )}
                </CardContent>
              </Card>

              {/* Projects */}
              <Card className="shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between pb-4">
                  <CardTitle className="text-lg font-semibold">
                    {`Projects (${
                      workspaceInfoData.data.workspace.projects?.length ?? 0
                    })`}
                  </CardTitle>
                  <Dialog
                    open={isCreateProjectOpen}
                    onOpenChange={setIsCreateProjectOpen}
                  >
                    <DialogTrigger
                      disabled={roleData?.data?.role === "guest"}
                      className="cursor-pointer"
                    >
                      <CustomTooltip
                        content={
                          roleData?.data?.role === "guest"
                            ? "Guest is not allowed to create project"
                            : "Create a new project"
                        }
                        position="top"
                      >
                        <Plus
                          className={`h-4 w-4 ${
                            roleData?.data?.role === "guest"
                              ? "text-muted-foreground"
                              : ""
                          }`}
                        />
                      </CustomTooltip>
                    </DialogTrigger>
                    <DialogContent className="max-h-screen overflow-y-auto thin-scrollbar">
                      <DialogHeader>
                        <DialogTitle>Create Project</DialogTitle>
                        <DialogDescription>
                          Create a new project
                        </DialogDescription>
                      </DialogHeader>
                      <CreateProjectForm
                        onProjectCreated={() => {
                          setIsCreateProjectOpen(false);
                          dispatch(setWorkspaceInfoModified(true));
                        }}
                      />
                    </DialogContent>
                  </Dialog>
                </CardHeader>
                <CardContent className="space-y-4 max-h-[400px] overflow-y-scroll thin-scrollbar">
                  {(workspaceInfoData.data.workspace.projects ?? []).map(
                    (project, index) => (
                      <ProjectCard key={project._id} project={project} />
                    )
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* People Section */}
              <Card className="shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between pb-4">
                  <CardTitle className="text-lg font-semibold">
                    {`People (${
                      (workspaceInfoData.data.workspace.members ?? []).length +
                      1
                    })`}
                  </CardTitle>
                  <Button size="icon" variant="ghost" className="h-8 w-8">
                    <Settings className="h-4 w-4" />
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3 max-h-[400px] overflow-y-scroll thin-scrollbar">
                  {workSpaceMmbers.map((person, index) => {
                    console.log("person", person);
                    return (
                      <PersonCard
                        key={person.userId}
                        userId={person.userId}
                        onDelete={handleMemberDeleted}
                      />
                    );
                  })}
                </CardContent>
              </Card>
            </div>
          </>
        )}
    </div>
  );
}
