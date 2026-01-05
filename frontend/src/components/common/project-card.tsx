import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Project } from "@/redux/services/project/project-model";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { Button } from "../ui/button";
import { CustomTooltip } from "./CustomTooltip";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { strict } from "assert";
import { string } from "zod";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const router = useRouter();
  const { user } = useAuth();
  console.log('project',project,'user',user)
  return (
    <Link href={`/project/${project._id}`} className="w-full">
      <div className="flex items-center justify-between w-full gap-3 px-4 py-3 cursor-pointer rounded-lg bg-card hover:bg-accent transition-colors duration-300 group">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Avatar className="h-12 w-12 shrink-0">
            <AvatarFallback className="bg-primary text-primary-foreground font-semibold text-lg">
              {project.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <p className="font-medium text-foreground truncate">{project.name}</p>
        </div>
        <CustomTooltip
        position="top"
        content={
          user?._id ===project.owner._id || project.members.includes(user?._id!)?
          'Chat with in project':
          'Not a member of this project'
        }
        >
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 transition-all opacity-0 group-hover:opacity-100 hover:bg-destructive/10 hover:text-primary shrink-0 disabled:opacity-0 disabled:group-hover:opacity-50"
            disabled={user?._id !==project.owner._id && !project.members.includes(user?._id!)}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              router.push(`/chat/project/${project._id}`);
              // Handle chat button click here
            }}
          >
            <MessageCircle className="h-4 w-4" />
          </Button>
        </CustomTooltip>
      </div>
    </Link>
  );
}
