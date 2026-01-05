"use client";

import * as React from "react";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Box from "@mui/material/Box";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Check,
  ChevronDownIcon,
  ChevronsUpDown,
  ClipboardList,
  Edit,
  EllipsisVertical,
  List,
  Trash,
  Loader as LoaderIcon,
} from "lucide-react";
import Loader from "@/components/common/Loader";
import AppPagination from "@/components/common/Pagination";
import { useSearchParams, useRouter } from "next/navigation";
import { useGetWorkSpaceTasksQuery } from "@/redux/services/task/task-api";
import { useAppSelector } from "@/hooks/reduxHook";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import useWorkspace from "@/hooks/useWorkspace";
import { is } from "date-fns/locale";
import Skeleton from "@mui/material/Skeleton";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { stat } from "fs";
import { usePathname } from "next/navigation";
import path from "path";
import { Calendar } from "@/components/ui/calendar";
import Lottie from "lottie-react";
import EmptyBox from "../../../../public/assets/empty_box_blue.json";
import {
  Dialog,
  DialogHeader,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { setWorkspaceInfoModified } from "@/redux/features/workspace-slice";
import UpdateTaskForm from "@/components/task/EditTaskForm";
import { useAppDispatch } from "@/hooks/reduxHook";
import { set } from "zod";
import DialogActions from "@mui/material/DialogActions";
import { useDeleteTaskMutation } from "@/redux/services/task/task-api";
import { AppError } from "@/types/AppError";
import { toast } from "sonner";
import Example from "@/components/common/Kanban";
import DeleteAlert from "@/components/common/DeleteAlert";
import { useAuth } from "@/context/AuthContext";
import { setSelectedProject } from "@/redux/features/project-slice";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import TaskFilterBar from "@/components/common/TaskFilter";

interface Task {
  id: string;
  name: string;
  project: {
    name: string;
    initial: string;
  };
  assignee: {
    name: string;
    initial: string;
  };
  dueDate: string;
  status: "backlog" | "todo" | "in-progress" | "done" | "in-review";
}



const statusConfig = {
  backlog: {
    label: "Backlog",
    bgClass: "bg-status-backlog text-status-backlog-fg",
  },
  todo: { label: "Todo", bgClass: "bg-status-todo text-status-todo-fg" },
  "in-progress": {
    label: "In Progress",
    bgClass: "bg-status-in-progress text-status-in-progress-fg",
  },
  done: { label: "Done", bgClass: "bg-status-done text-status-done-fg" },
  "in-review": {
    label: "In Review",
    bgClass: "bg-status-in-review text-status-in-review-fg",
  },
};

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

export default function TaskPage() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const page = searchParams.get("page") || "1";
  const status = searchParams.get("status");
  const assignee = searchParams.get("assignee");
  const project = searchParams.get("project");
  const dueDate = searchParams.get("dueDate");
  const [value, setValue] = React.useState(0);
  const [isUpdateTaskOpen, setIsUpdateTaskOpen] = useState(false);
  const [timeZoneDueDate, setTimeZoneDueDate] = useState<string | null>(null);
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const dispatch = useAppDispatch();

  console.log("task page render");

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };
  const { workspaceInfoData, isWorkspaceInfoLoading, isWorkspaceInfoError } =
    useWorkspace();
  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const { selectedProject } = useAppSelector((state) => state.project);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const {
    data: taskData,
    isLoading,
    isError,
  } = useGetWorkSpaceTasksQuery({
    workspaceId: selectedWorkspace?._id!,
    status: status ?? undefined,
    assignee: assignee ?? undefined,
    project: selectedProject?._id,
    dueDate: timeZoneDueDate
      ? new Date(timeZoneDueDate).toISOString().split("T")[0]
      : undefined,
    page: parseInt(page),
    limit: 5,
  });
  const [
    deleteTask,
    { isError: isTaskDeleteError, isLoading: isDeletingTask },
  ] = useDeleteTaskMutation();
  useEffect(() => {
    if (dueDate) {
      const date = new Date(dueDate);
      date.setDate(date.getDate() + 1);
      setTimeZoneDueDate(date.toISOString().split("T")[0]);
    } else {
      setTimeZoneDueDate(null);
    }
  }, [dueDate]);

  const toggleRow = (id: string) => {
    const newSelected = new Set(selectedRows);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedRows(newSelected);
  };

  const toggleAll = () => {
    if (selectedRows.size === taskData?.data?.tasks.length) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(taskData?.data?.tasks.map((t) => t._id)));
    }
  };

  const onPageChange = (page: number) => {
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.delete("page");
    if (page === 1) {
      router.push(`/tasks?${newSearchParams.toString()}`);
      return;
    } else {
      if (Array.from(newSearchParams.entries()).length)
        router.push(`/tasks?page=${page}&${newSearchParams.toString()}`);
      else router.push(`/tasks?page=${page}`);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await deleteTask({ taskId }).unwrap();
      toast.success("Task deleted successfully", {
        description: new Date().toLocaleTimeString(),
      });
      setIsDeleteDialogOpen(false);
    } catch (error) {
      const errMsg = (error as AppError).data?.message;
      toast.error(errMsg, {
        description: new Date().toLocaleTimeString(),
      });
    }
  };

  useEffect(() => {
    if (workspaceInfoData) {
      dispatch(
        setSelectedProject(workspaceInfoData.data.workspace.projects[0])
      );
    }
  }, [workspaceInfoData]);

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <header className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Tasks</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Monitor all of your tasks here
          </p>
          <div className="mt-2 space-y-2">
            <h3 className="text-xs text-foreground font-medium">
              Selected Project
            </h3>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  className={cn(
                    "px-2 py-1 h-fit rounded-full min-w-48",
                    !selectedProject && "text-muted-foreground"
                  )}
                >
                  {selectedProject ? (
                    <div className="px-2 py-1 rounded-full flex items-center gap-2">
                      <List className="w-4 h-4" />
                      <span className="ml-2">
                        {
                          workspaceInfoData?.data.workspace.projects.find(
                            (project) => project._id === selectedProject._id
                          )?.name
                        }
                      </span>
                    </div>
                  ) : (
                    <div className="px-2 py-1 rounded-full flex items-center gap-2">
                      <List className="w-4 h-4" />
                      <span className="ml-2">Select Project</span>
                    </div>
                  )}
                  <ChevronsUpDown className="ml-auto h-4 w-4 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="p-0 w-full">
                <Command className="w-full">
                  <CommandInput placeholder="Search task..." />
                  <CommandList>
                    <CommandEmpty>No language found.</CommandEmpty>
                    <CommandGroup>
                      {workspaceInfoData?.data.workspace.projects.map(
                        (project) => (
                          <CommandItem
                            className={cn(
                              "w-full justify-between p-2 h-fit rounded-full",
                              !selectedProject && "text-muted-foreground"
                            )}
                            value={project.name}
                            key={project._id}
                            onSelect={() => {
                              dispatch(setSelectedProject(project));
                            }}
                          >
                            {
                              <div className="px-2 py-1 rounded-full">
                                {project.name}
                              </div>
                            }
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                project._id === selectedProject?._id
                                  ? "opacity-100"
                                  : "opacity-0"
                              )}
                            />
                          </CommandItem>
                        )
                      )}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </header>
      <Box sx={{ width: "100%" }}>
        <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
          <Tabs
            className="w-full"
            value={value}
            onChange={handleChange}
            aria-label="basic tabs example"
            indicatorColor="primary" // you can set it to 'primary', 'secondary' or custom with sx
            textColor="primary" // allows custom color
            sx={{
              "& .MuiTab-root": {
                color: "gray", // Unselected tab text color
              },
              //   "& .Mui-selected": {
              //     color: "#1976d2", // Selected tab text color
              //   },
              //   "& .MuiTabs-indicator": {
              //     backgroundColor: "#1976d2", // Bottom border color (indicator)
              //   },
            }}
          >
            <Tab label="Table" {...a11yProps(0)} />
            <Tab label="Kanban" {...a11yProps(1)} />
          </Tabs>
        </Box>
        {!isError && isLoading && (
          <div className="flex items-center justify-center w-full h-screen">
            <LoaderIcon size={20} className="animate-spin" color="white" />
          </div>
        )}
        {!isError && !isLoading && selectedProject && taskData?.data && (
          <>
            <CustomTabPanel value={value} index={0}>
              <TaskFilterBar
                status={
                  (status ?? null) as
                    | "backlog"
                    | "todo"
                    | "in-progress"
                    | "done"
                    | "in-review"
                    | null
                }
                assignee={assignee ?? null}
                project={project ?? null}
                dueDate={dueDate ? new Date(dueDate) : undefined}
              />
              {taskData.data.tasks.length > 0 && (
                <div className="w-full rounded-lg border border-border bg-card overflow-x-auto">
                  <Table className="w-full">
                    <TableHeader>
                      <TableRow className="border-b border-border bg-muted hover:bg-muted">
                        <TableHead className="w-12 px-4">
                          <Checkbox
                            checked={
                              selectedRows.size ===
                                taskData.data.tasks.length &&
                              taskData.data.tasks.length > 0
                            }
                            //   indeterminate={
                            //     selectedRows.size > 0 &&
                            //     selectedRows.size < tasks.length
                            //       ? true
                            //       : false
                            //   }
                            onCheckedChange={toggleAll}
                          />
                        </TableHead>
                        <TableHead className="font-semibold text-foreground">
                          Task Name{" "}
                          <span className="text-muted-foreground">↑</span>
                        </TableHead>
                        <TableHead className="font-semibold text-foreground">
                          Project{" "}
                          <span className="text-muted-foreground">↑</span>
                        </TableHead>
                        <TableHead className="font-semibold text-foreground">
                          Assignee{" "}
                          <span className="text-muted-foreground">↑</span>
                        </TableHead>
                        <TableHead className="font-semibold text-foreground">
                          Due Date{" "}
                          <span className="text-muted-foreground">↑</span>
                        </TableHead>
                        <TableHead className="font-semibold text-foreground">
                          Status{" "}
                          <span className="text-muted-foreground">↑</span>
                        </TableHead>
                        <TableHead className="font-semibold text-foreground">
                          Actions{" "}
                          <span className="text-muted-foreground">↑</span>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {taskData.data.tasks.map((task) => (
                        <TableRow
                          key={task._id}
                          className="border-b border-border hover:bg-muted/50"
                        >
                          <TableCell className="px-4">
                            <Checkbox
                              checked={selectedRows.has(task._id)}
                              onCheckedChange={() => toggleRow(task._id)}
                            />
                          </TableCell>
                          <TableCell className="font-medium text-foreground">
                            {task.name}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="secondary"
                              className="rounded-full w-8 h-8 bg-primary text-primary-foreground font-medium text-xs px-2 py-1"
                            >
                              {task.projectDetail?.name.charAt(0).toUpperCase()}
                            </Badge>
                            <span className="ml-2 text-sm text-foreground">
                              {task.projectDetail?.name}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
                                {task.assigneeDetail?.userName
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>
                              <span className="text-sm text-foreground">
                                {task.assigneeDetail?.userName}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell
                            className="text-sm"
                            style={{ color: "var(--destructive)" }}
                          >
                            {new Date(task.dueDate).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              }
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="secondary"
                              className={`${
                                statusConfig[task.status].bgClass
                              } rounded-full px-3 py-1 text-xs font-medium`}
                            >
                              {statusConfig[task.status].label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Popover>
                              <PopoverTrigger
                                asChild
                                className="rounded-full hover:bg-muted w-fit"
                              >
                                <Button
                                  variant="ghost"
                                  className="justify-start"
                                >
                                  <EllipsisVertical className="w-4 h-4" />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-52">
                                <div className="w-full space-y-2">
                                  <Dialog
                                    open={isUpdateTaskOpen}
                                    onOpenChange={setIsUpdateTaskOpen}
                                  >
                                    <DialogTrigger
                                      asChild
                                      disabled={
                                        !selectedWorkspace?.isOwner &&
                                        ![
                                          task.owner,
                                          task.projectDetail?.owner,
                                        ].includes(user?._id)
                                      }
                                    >
                                      <Button
                                        variant="ghost"
                                        className="w-full justify-start"
                                        disabled={
                                          !selectedWorkspace?.isOwner &&
                                          ![
                                            task.owner,
                                            task.projectDetail?.owner,
                                          ].includes(user?._id)
                                        }
                                      >
                                        <Edit className="w-4 h-4 mr-2" />
                                        Edit Task
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent className="max-h-screen overflow-y-auto thin-scrollbar">
                                      <DialogHeader>
                                        <DialogTitle>Edit Task</DialogTitle>
                                        <DialogDescription>
                                          Make changes to your task here.
                                        </DialogDescription>
                                      </DialogHeader>
                                      <UpdateTaskForm
                                        task={task}
                                        onTaskCreated={() => {
                                          setIsUpdateTaskOpen(false);
                                          dispatch(
                                            setWorkspaceInfoModified(true)
                                          );
                                        }}
                                      />
                                    </DialogContent>
                                  </Dialog>
                                  <Dialog
                                    open={isDeleteDialogOpen}
                                    onOpenChange={setIsDeleteDialogOpen}
                                  >
                                    <DialogTrigger
                                      className="w-full"
                                      disabled={
                                        !selectedWorkspace?.isOwner &&
                                        ![
                                          task.owner,
                                          task.projectDetail?.owner,
                                        ].includes(user?._id)
                                      }
                                    >
                                      <Button
                                        variant="destructive"
                                        className="w-full justify-start"
                                        disabled={
                                          !selectedWorkspace?.isOwner &&
                                          ![
                                            task.owner,
                                            task.projectDetail?.owner,
                                          ].includes(user?._id)
                                        }
                                      >
                                        <Trash className="w-4 h-4 mr-2" />
                                        Delete Task
                                      </Button>
                                    </DialogTrigger>
                                    <DeleteAlert
                                      onDelete={() => {
                                        handleDeleteTask(task._id);
                                      }}
                                      onCancel={() => {
                                        setIsDeleteDialogOpen(false);
                                      }}
                                      isDeleting={isDeletingTask}
                                      isOpen={isDeleteDialogOpen}
                                    />
                                  </Dialog>
                                </div>
                              </PopoverContent>
                            </Popover>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
              {taskData.data.tasks.length === 0 && (
                <div className="flex w-full items-center justify-center">
                  <Lottie
                    animationData={EmptyBox}
                    style={{ height: "300px", width: "300px" }}
                  />
                </div>
              )}
            </CustomTabPanel>
            <CustomTabPanel value={value} index={1}>
              <Example projectId={selectedProject?._id} />
            </CustomTabPanel>
          </>
        )}
      </Box>
      {value === 0 &&
        !isError &&
        !isLoading &&
        selectedProject &&
        taskData?.data && (
          <AppPagination
            currentPage={parseInt(page)}
            totalPages={taskData.data.paginateData.totalPages}
            onPageChange={onPageChange}
          />
        )}
    </div>
  );
}

