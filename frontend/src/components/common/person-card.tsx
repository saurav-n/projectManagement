import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useGetWorkspaceUserQuery } from "@/redux/services/workspace/workspace-api";
import { useAppSelector } from "@/hooks/reduxHook";
import { use, useRef, useState } from "react";
import { da } from "zod/v4/locales";
import { Skeleton } from "../ui/skeleton";
import { Badge } from "../ui/badge";
import { useAuth } from "@/context/AuthContext";
import { PopoverContent, PopoverTrigger, Popover } from "../ui/popover";
import { Button } from "../ui/button";
import { EllipsisVertical } from "lucide-react";
import { useGetUserRoleQuery } from "@/redux/services/workspace/workspace-api";
import { useChangeMemberRoleMutation } from "@/redux/services/workspace/workspace-api";
import { AppError } from "@/types/AppError";
import { toast } from "sonner";
import Loader from "./Loader";
import { WorkspaceMember } from "@/redux/services/workspace/workspace-model";

interface PersonCardProps {
  userId: string;
  onDelete: (member: WorkspaceMember) => void;
}

const badgeVariant: Record<
  'member' | 'guest' | 'owner',
  "secondary" | "destructive" | "default" | "outline"
> = {
  owner: "default",
  member: "secondary",
  guest: "destructive",
};

export function PersonCard({ userId, onDelete}: PersonCardProps) {
  const [changeMemberRole,{isLoading:isChangingRole}]=useChangeMemberRoleMutation()
  const { user } = useAuth();
  const [memberPopupOpen, setMemberPopupOpen] = useState(false);
  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const {data:roleData}=useGetUserRoleQuery({
    workspaceId:selectedWorkspace?._id ?? "",
    userId:user?._id ?? ""
  })
  const { data, isLoading,refetch } = useGetWorkspaceUserQuery({
    workspaceId: selectedWorkspace?._id!,
    userId,
  });

  console.log(userId, data);
  console.log("roleData from person card", roleData);

  const handleChangeRole=async()=>{
    const changedRole=data?.data?.user.role==='member'?'guest':'member'
    try {
      await changeMemberRole({
        workspaceId:selectedWorkspace?._id ?? "",
        memberId:userId,
        role:changedRole
      }).unwrap()
      toast.success("Role changed successfully",{
        description:new Date().toLocaleTimeString()
      })
      setMemberPopupOpen(false)
    } catch (error) {
      const errMsg = (error as AppError).data?.message;
      toast.error(errMsg, {
        description: new Date().toLocaleTimeString(),
      });
    }
  }


  return (
    <>
      {isLoading && (
        <div className="flex items-center space-x-4">
          <Skeleton className="h-12 w-12 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-[250px]" />
            <Skeleton className="h-4 w-[200px]" />
          </div>
        </div>
      )}
      {!isLoading && data && (
        <div className="flex items-center gap-3 rounded-lg bg-card-secondary p-4">
          <Avatar className="h-10 w-10 bg-secondary">
            <AvatarFallback className="bg-secondary text-secondary-foreground font-medium">
              {data.data?.user.userName.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <span className="flex gap-2">
              <p className="font-medium text-foreground">
                {data.data?.user.userName}
              </p>
              {user && user._id === userId && (
                <p className="font-medium text-foreground">(You)</p>
              )}
              <Badge variant={badgeVariant[data?.data?.user.role!]}>{data?.data?.user.role}</Badge>
            </span>
            <p className="text-sm text-muted-foreground truncate">
              {data.data?.user.email}
            </p>
          </div>
          {roleData?.data?.role === "owner" && data?.data?.user.role !== "owner" && (
            <Popover open={memberPopupOpen} onOpenChange={setMemberPopupOpen}>
              <PopoverTrigger
                asChild
                className="rounded-full hover:bg-muted w-fit"
                onClick={() => setMemberPopupOpen(prev=>!prev)}
              >
                <Button variant="ghost" className="justify-start">
                  <EllipsisVertical className="w-4 h-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[200px]">
                <div className="flex flex-col gap-2">
                  <Button
                    variant="outline"
                    className="justify-start"
                    onClick={() => {
                      handleChangeRole();
                    }}
                  >
                    {!isChangingRole && `Make ${data?.data?.user.role === "member" ? "Guest" : "Member"}`}
                    {isChangingRole && <Loader />}
                  </Button>
                  <Button
                    variant="destructive"
                    className="justify-start"
                    onClick={() => {
                      onDelete(data.data?.user!);
                    }}
                  >
                    Remove
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          )}
        </div>
      )}
    </>
  );
}
