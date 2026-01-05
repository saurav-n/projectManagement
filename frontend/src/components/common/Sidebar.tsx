"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "../ui/separator";
import {
  House,
  CircleCheckBig,
  Settings,
  Users,
  Plus,
  Moon,
  Sun,
  Check,
  ChevronsUpDown,
} from "lucide-react";
import { useEffect, useState } from "react";
import NavBtn from "./NavBtn";
import { Button } from "../ui/button";
import ProjectListItem from "../projects/ProjectListItem";
import Logo from "./Logo";
import { useTheme } from "next-themes";
import useWorkspace from "@/hooks/useWorkspace";
import { useAppDispatch, useAppSelector } from "@/hooks/reduxHook";
import { setSelectedWorkspace } from "@/redux/features/workspace-slice";
import { Skeleton } from "../ui/skeleton";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../ui/command";
import { cn } from "@/lib/utils";
import WorkspaceListCard from "../workspace/workspaceLIstCard";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  DialogHeader,
} from "../ui/dialog";
import { CreateWorkspaceForm } from "../workspace/CreateWorkspaceForm";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useLogoutMutation } from "@/redux/services/auth/auth-api";
import { AppError } from "@/types/AppError";
import { toast } from "sonner";
import { is } from "date-fns/locale";
import Loader from "./Loader";
import { useResponsive } from "@/context/ResponsiveContext";

export default function Sidebar() {
  const { isSmallScreen,isSidebarOpen,setIsSidebarOpen } = useResponsive();
  const [logout, { isLoading }] = useLogoutMutation();
  const { user, signout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const { theme, setTheme } = useTheme();
  const [activeNavIndex, setActiveNavIndex] = useState(0);
  const { workspaceData, isWorkspaceLoading, isWorkspaceError } =
    useWorkspace();
  const [isCreateWorkspaceOpen, setIsCreateWorkspaceOpen] = useState(false);
  const projects = [
    "Web Developement",
    "Mobile Developement",
    "UI Design",
    "Frontend",
    "Backend",
    "Frontend",
    "Frontend",
    "Frontend",
    "Frontend",
    "Frontend",
    "Frontend",
    "Frontend",
  ];
  const navBtns = [
    {
      icon: <House />,
      title: "Home",
      path: "/",
    },
    {
      icon: <CircleCheckBig />,
      title: "My Tasks",
      path: "/tasks",
    },
    {
      icon: <Settings />,
      title: "Settings",
      path: "/settings",
    },
    {
      icon: <Users />,
      title: "Members",
      path: "/members",
    },
  ];

  const handleSignOut = async () => {
    try {
      await logout().unwrap();
      toast.success("Logged out successfully", {
        description: new Date().toLocaleString(),
      });
      signout();
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("accessToken");
      const redirectUrl = window.location.pathname;
      router.push(`/login?redirectUrl=${redirectUrl}`);
    } catch (error) {
      const errMsg = (error as AppError).data?.message;
      toast.error(errMsg, {
        description: new Date().toLocaleDateString(),
      });
    }
  };

  useEffect(() => {
    if (workspaceData) {
      if (!selectedWorkspace)
        dispatch(setSelectedWorkspace(workspaceData.data.workspaces[0]));
      else
        dispatch(
          setSelectedWorkspace(
            workspaceData.data.workspaces.find(
              (workspace) => workspace._id === selectedWorkspace._id
            )!
          )
        );
    }
  }, [workspaceData]);
  return (
    <>
      {isSmallScreen && (
        <div className={`fixed h-screen w-screen ${isSidebarOpen?'block':'hidden'} backdrop-blur-sm z-30`}></div>
      )}
      <aside className={`w-full max-w-64 h-screen text-sidebar-foreground ${isSmallScreen?`fixed right-0 bg-card ${isSidebarOpen?'translate-x-0':'translate-x-full'}`:''}  flex flex-col border-sidebar border-r-2 border-r-border transition-all duration-300 z-40`}>
        <div
          className={`pb-8 ${isSmallScreen?'pt-20':'pt-4'} w-full flex justify-between px-4 flex-shrink-0`}
          suppressHydrationWarning
        >
          <Logo />
          <span className="flex gap-2 items-center">
            <Popover>
              <PopoverTrigger className="">
                <div className="flex items-center justify-center rounded-md bg-secondary w-8 h-8 cursor-pointer hover:bg-accent transition-all duration-300">
                  {user?.userName[0].toUpperCase()}
                </div>
              </PopoverTrigger>
              <PopoverContent className="w-52 rounded-md bg-popover p-2 shadow-lg">
                <div className="flex flex-col gap-2">
                  <div className="flex flex-col">
                    <h4 className="text-base font-semibold">{user?.userName}</h4>
                    <p className="text-muted-foreground text-xs">{user?.email}</p>
                  </div>
                  <Button
                    className="w-full"
                    variant="outline"
                    onClick={() => {
                      handleSignOut();
                    }}
                  >
                    {isLoading && <Loader />}
                    {!isLoading && "Sign out"}
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
            <Popover>
              <PopoverTrigger className="">
                <div className="flex items-center justify-center rounded-md bg-secondary w-8 h-8 cursor-pointer hover:bg-accent transition-all duration-300 text-sm">
                  <Moon className="text-sidebar-foreground group-hover:scale-110 transition-all duration-300 w-5 h-5" />
                </div>
              </PopoverTrigger>
              <PopoverContent className="w-40 rounded-md bg-popover p-2 shadow-lg">
                <div className="flex flex-col gap-2 w-full">
                  <Button
                    variant={theme === "system" ? "default" : "outline"}
                    onClick={() => {
                      setTheme("system");
                    }}
                    className="justify-start! px-2! py-1!"
                  >
                    System
                  </Button>
                  <Button
                    variant={theme === "light" ? "default" : "outline"}
                    onClick={() => {
                      setTheme("light");
                    }}
                    className="!justify-start !px-2 !py-1"
                  >
                    Light
                  </Button>
                  <Button
                    variant={theme === "dark" ? "default" : "outline"}
                    onClick={() => {
                      setTheme("dark");
                    }}
                    className="!justify-start !px-2 !py-1"
                  >
                    Dark
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </span>
        </div>
        <div className="px-4 flex-1 overflow-y-auto thin-scrollbar">
          <div className="pb-4">
            <span className="w-full flex justify-between">
              <p className="sidebar-header">workspaces</p>
              <Dialog
                open={isCreateWorkspaceOpen}
                onOpenChange={setIsCreateWorkspaceOpen}
              >
                <DialogTrigger>
                  <Plus className="h-4 w-4 cursor-pointer" />
                </DialogTrigger>
                <DialogContent className="max-h-screen overflow-y-auto thin-scrollbar">
                  <DialogHeader></DialogHeader>
                  <CreateWorkspaceForm
                    onWorkspaceCreated={() => {
                      setIsCreateWorkspaceOpen(false);
                    }}
                  />
                </DialogContent>
              </Dialog>
            </span>
            {!isWorkspaceError && isWorkspaceLoading && (
              <Skeleton className="w-full h-4 rounded-md" />
            )}
            {!isWorkspaceError && !isWorkspaceLoading && selectedWorkspace && (
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className={cn(
                      "w-full justify-between p-2 h-fit rounded-full",
                      !selectedWorkspace && "text-muted-foreground"
                    )}
                  >
                    {selectedWorkspace ? (
                      <div className="w-[80%]">
                        <WorkspaceListCard
                          workspace={
                            workspaceData?.data.workspaces.find(
                              (workspace) =>
                                workspace._id === selectedWorkspace._id
                            )!
                          }
                        />
                      </div>
                    ) : (
                      "Select workspace"
                    )}
                    <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="p-0 w-full">
                  <Command className="w-full">
                    <CommandInput placeholder="Search task..." />
                    <CommandList>
                      <CommandEmpty>No language found.</CommandEmpty>
                      <CommandGroup>
                        {workspaceData?.data.workspaces.map((workspace) => (
                          <CommandItem
                            className={cn(
                              "w-full justify-between p-2 h-fit rounded-full",
                              !selectedWorkspace && "text-muted-foreground"
                            )}
                            value={workspace.name}
                            key={workspace._id}
                            onSelect={() => {
                              dispatch(setSelectedWorkspace(workspace));
                            }}
                          >
                            {
                              <div className="w-[80%]">
                                <WorkspaceListCard workspace={workspace} />
                              </div>
                            }
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                workspace._id === selectedWorkspace?._id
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
            )}
          </div>
          <Separator className="w-full" />

          <div className="py-4">
            <div className="w-full flex flex-col gap-2">
              {navBtns.map((btn, index) => (
                <Link href={btn.path} key={index} className="w-full">
                  <NavBtn
                    key={index}
                    title={btn.title}
                    icon={btn.icon}
                    isActive={pathname === btn.path}
                    onClick={() => {
                      setIsSidebarOpen(false);
                      setActiveNavIndex(index);
                    }}
                  />
                </Link>
              ))}
            </div>
          </div>
          <Separator className="w-full" />
        </div>
      </aside>
    </>
  );
}
