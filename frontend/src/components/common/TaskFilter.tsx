import useWorkspace from "@/hooks/useWorkspace";
import Skeleton from "@mui/material/Skeleton";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { Check, ChevronDownIcon, ChevronsUpDown, List } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "../ui/command";
import { Calendar } from "../ui/calendar";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion";

const statusOptions = [
  { value: "backlog", label: "Backlog" },
  { value: "todo", label: "Todo" },
  { value: "in-progress", label: "In Progress" },
  { value: "done", label: "Done" },
  { value: "in-review", label: "In Review" },
];

interface TaskFilterBarProps {
  status: "backlog" | "todo" | "in-progress" | "done" | "in-review" | null;
  assignee: string | null;
  project: string | null;
  dueDate: Date | undefined;
}

export default function TaskFilterBar({
  status,
  assignee,
  project,
  dueDate,
}: TaskFilterBarProps) {
  console.log("task filter bar render", status, assignee, project, dueDate);
  const { isWorkspaceInfoError, isWorkspaceInfoLoading, workspaceInfoData } =
    useWorkspace();
  const [selectedStatus, setSelectedStatus] = useState<
    "backlog" | "todo" | "in-progress" | "done" | "in-review" | null
  >(status);
  const [selectedAssignee, setSelectedAssignee] = useState<string | null>(
    assignee
  );
  const [selectedProject, setSelectedProject] = useState<string | null>(
    project
  );
  const [date, setDate] = useState<Date | undefined>(dueDate);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    let baseRoute = "";
    if ([pathname].includes("?")) {
      baseRoute = pathname.split("?")[0];
    } else {
      baseRoute = pathname;
    }
    const newSearchParams = new URLSearchParams();
    if (selectedStatus) {
      newSearchParams.set("status", selectedStatus);
    }
    if (selectedProject) {
      newSearchParams.set("project", selectedProject);
    }
    if (selectedAssignee) {
      newSearchParams.set("assignee", selectedAssignee);
    }
    if (date) {
      newSearchParams.set("dueDate", date.toDateString());
    }
    if (newSearchParams.toString() !== "")
      router.push(`${baseRoute}?${newSearchParams.toString()}`);
  }, [selectedStatus, selectedProject, selectedAssignee, date]);

  useEffect(() => {
    setSelectedStatus(status);
    setSelectedAssignee(assignee);
    setSelectedProject(project);
    setDate(dueDate);
  }, [status, assignee, project, dueDate]);

  return (
    <>
      {!isWorkspaceInfoError && isWorkspaceInfoLoading && (
        <div className="flex flex-wrap gap-2 mb-4">
          <Skeleton variant="rounded" width={80} height={20} />
          <Skeleton variant="rounded" width={80} height={20} />
          <Skeleton variant="rounded" width={80} height={20} />
        </div>
      )}
      {!isWorkspaceInfoLoading &&
        !isWorkspaceInfoError &&
        workspaceInfoData && (
          <div className="mb-4 w-full max-w-3xl justify-between gap-4 hidden md:flex overflow-y-scroll">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  className={cn(
                    "px-2 py-1 h-fit rounded-full w-full max-w-48",
                    !selectedStatus && "text-muted-foreground"
                  )}
                >
                  {selectedStatus ? (
                    <div className="px-2 py-1 rounded-full flex items-center gap-2">
                      <List className="w-4 h-4" />
                      <span className="ml-2">
                        {
                          statusOptions.find(
                            (option) => option.value === selectedStatus
                          )?.label
                        }
                      </span>
                    </div>
                  ) : (
                    <div className="px-2 py-1 rounded-full flex items-center gap-2">
                      <List className="w-4 h-4" />
                      <span className="ml-2">Select Status</span>
                    </div>
                  )}
                  <ChevronsUpDown className="h-4 w-4 opacity-50 ml-auto" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="p-0 w-full">
                <Command className="w-full">
                  <CommandInput placeholder="Search task..." />
                  <CommandList>
                    <CommandEmpty>No language found.</CommandEmpty>
                    <CommandGroup>
                      {statusOptions.map((statusOption) => (
                        <CommandItem
                          className={cn(
                            "w-full justify-between p-2 h-fit rounded-full",
                            !selectedStatus && "text-muted-foreground"
                          )}
                          value={statusOption.value}
                          key={statusOption.value}
                          onSelect={() => {
                            setSelectedStatus(statusOption.value as any);
                          }}
                        >
                          {
                            <div className="px-2 py-1 rounded-full">
                              {statusOption.label}
                            </div>
                          }
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              statusOption.value === selectedStatus
                                ? "opacity-100"
                                : "opacity-0"
                            )}
                          />
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  className={cn(
                    "px-2 py-1 h-fit rounded-full min-w-48",
                    !selectedAssignee && "text-muted-foreground"
                  )}
                >
                  {selectedAssignee ? (
                    <div className="px-2 py-1 rounded-full flex items-center gap-2">
                      <List className="w-4 h-4" />
                      <span className="ml-2">
                        {
                          [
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
                            ...workspaceInfoData.data.workspace.members,
                          ].find((member) => member.userId === selectedAssignee)
                            ?.userName
                        }
                      </span>
                    </div>
                  ) : (
                    <div className="px-2 py-1 rounded-full flex items-center gap-2">
                      <List className="w-4 h-4" />
                      <span className="ml-2">Select Assignee</span>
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
                      {[
                        {
                          userId:
                            workspaceInfoData?.data.workspace.ownerInfo._id,
                          role: "owner",
                          userName:
                            workspaceInfoData.data.workspace.ownerInfo.userName,
                          _id: workspaceInfoData.data.workspace.ownerInfo._id,
                        },
                        ...workspaceInfoData.data.workspace.members!,
                      ].map((member) => (
                        <CommandItem
                          className={cn(
                            "w-full justify-between p-2 h-fit rounded-full",
                            !selectedStatus && "text-muted-foreground"
                          )}
                          value={member.userName}
                          key={member.userId}
                          onSelect={() => {
                            setSelectedAssignee(member.userId as any);
                          }}
                        >
                          {
                            <div className="px-2 py-1 rounded-full">
                              {member.userName}
                            </div>
                          }
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              member.userId === selectedAssignee
                                ? "opacity-100"
                                : "opacity-0"
                            )}
                          />
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  id="date"
                  className="w-48 justify-between font-normal"
                >
                  {date
                    ? new Date(date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })
                    : "Select date"}
                  <ChevronDownIcon />
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className="w-auto overflow-hidden p-0"
                align="start"
              >
                <Calendar
                  mode="single"
                  selected={date}
                  captionLayout="dropdown"
                  onSelect={(date) => {
                    setDate(date);
                    setOpen(false);
                  }}
                />
              </PopoverContent>
            </Popover>
            <Button
              variant="link"
              className="text-sm self-end transition-all duration-300"
              onClick={() => {
                setSelectedAssignee(null);
                setSelectedProject(null);
                setSelectedStatus(null);
                setDate(undefined);
                let baseRoute = "";
                if ([pathname].includes("?")) {
                  baseRoute = pathname.split("?")[0];
                } else {
                  baseRoute = pathname;
                }
                router.push(baseRoute);
              }}
            >
              Clear Filters
            </Button>
          </div>
        )}
      <Accordion
        type="single"
        collapsible
        defaultValue="Filters"
        className="md:hidden"
      >
        <AccordionItem value="Filters" className="border-border">
          <AccordionTrigger className="hover:no-underline">
            <div className="flex items-center justify-between w-full pr-2">
              <span className="text-lg font-semibold">Filters</span>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            {!isWorkspaceInfoError && isWorkspaceInfoError && (
              <div className="space-y-2 pr-2 flex flex-col">
                <Skeleton className="rounded-lg h-12 w-48" />
                <Skeleton className="rounded-lg h-12 w-48" />
                <Skeleton className="rounded-lg h-12 w-48" />
              </div>
            )}
            {!isWorkspaceInfoError &&
              !isWorkspaceInfoLoading &&
              workspaceInfoData && (
                <div className="space-y-2 pr-2 flex flex-col">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        className={cn(
                          "px-2 py-1 h-fit rounded-full w-full max-w-48",
                          !selectedStatus && "text-muted-foreground"
                        )}
                      >
                        {selectedStatus ? (
                          <div className="px-2 py-1 rounded-full flex items-center gap-2">
                            <List className="w-4 h-4" />
                            <span className="ml-2">
                              {
                                statusOptions.find(
                                  (option) => option.value === selectedStatus
                                )?.label
                              }
                            </span>
                          </div>
                        ) : (
                          <div className="px-2 py-1 rounded-full flex items-center gap-2">
                            <List className="w-4 h-4" />
                            <span className="ml-2">Select Status</span>
                          </div>
                        )}
                        <ChevronsUpDown className="h-4 w-4 opacity-50 ml-auto" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="p-0 w-full">
                      <Command className="w-full">
                        <CommandInput placeholder="Search task..." />
                        <CommandList>
                          <CommandEmpty>No language found.</CommandEmpty>
                          <CommandGroup>
                            {statusOptions.map((statusOption) => (
                              <CommandItem
                                className={cn(
                                  "w-full justify-between p-2 h-fit rounded-full",
                                  !selectedStatus && "text-muted-foreground"
                                )}
                                value={statusOption.value}
                                key={statusOption.value}
                                onSelect={() => {
                                  setSelectedStatus(statusOption.value as any);
                                }}
                              >
                                {
                                  <div className="px-2 py-1 rounded-full">
                                    {statusOption.label}
                                  </div>
                                }
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    statusOption.value === selectedStatus
                                      ? "opacity-100"
                                      : "opacity-0"
                                  )}
                                />
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>

                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        className={cn(
                          "px-2 py-1 h-fit rounded-full w-full max-w-48",
                          !selectedAssignee && "text-muted-foreground"
                        )}
                      >
                        {selectedAssignee ? (
                          <div className="px-2 py-1 rounded-full flex items-center gap-2">
                            <List className="w-4 h-4" />
                            <span className="ml-2">
                              {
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
                                  ...workspaceInfoData.data.workspace.members,
                                ].find(
                                  (member) => member.userId === selectedAssignee
                                )?.userName
                              }
                            </span>
                          </div>
                        ) : (
                          <div className="px-2 py-1 rounded-full flex items-center gap-2">
                            <List className="w-4 h-4" />
                            <span className="ml-2">Select Assignee</span>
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
                            {[
                              {
                                userId:
                                  workspaceInfoData?.data.workspace.ownerInfo
                                    ._id,
                                role: "owner",
                                userName:
                                  workspaceInfoData.data.workspace.ownerInfo
                                    .userName,
                                _id: workspaceInfoData.data.workspace.ownerInfo
                                  ._id,
                              },
                              ...workspaceInfoData.data.workspace.members!,
                            ].map((member) => (
                              <CommandItem
                                className={cn(
                                  "w-full justify-between p-2 h-fit rounded-full",
                                  !selectedStatus && "text-muted-foreground"
                                )}
                                value={member.userName}
                                key={member.userId}
                                onSelect={() => {
                                  setSelectedAssignee(member.userId as any);
                                }}
                              >
                                {
                                  <div className="px-2 py-1 rounded-full">
                                    {member.userName}
                                  </div>
                                }
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    member.userId === selectedAssignee
                                      ? "opacity-100"
                                      : "opacity-0"
                                  )}
                                />
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        id="date"
                        className="w-full justify-between font-normal max-w-48"
                      >
                        {date
                          ? new Date(date).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })
                          : "Select date"}
                        <ChevronDownIcon />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-auto overflow-hidden p-0"
                      align="start"
                    >
                      <Calendar
                        mode="single"
                        selected={date}
                        captionLayout="dropdown"
                        onSelect={(date) => {
                          setDate(date);
                          setOpen(false);
                        }}
                      />
                    </PopoverContent>
                  </Popover>
                  <Button
                    variant="link"
                    className="text-sm w-fit md:self-end transition-all duration-300"
                    onClick={() => {
                      setSelectedAssignee(null);
                      setSelectedProject(null);
                      setSelectedStatus(null);
                      setDate(undefined);
                      let baseRoute = "";
                      if ([pathname].includes("?")) {
                        baseRoute = pathname.split("?")[0];
                      } else {
                        baseRoute = pathname;
                      }
                      router.push(baseRoute);
                    }}
                  >
                    Clear Filters
                  </Button>
                </div>
              )}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </>
  );
}