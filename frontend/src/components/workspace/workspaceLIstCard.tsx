import { Workspace } from "@/redux/services/workspace/workspace-model";
import Image from "next/image";

interface WorkspaceListCardProps {
  workspace: Workspace;
}

export default function WorkspaceListCard({ workspace }: WorkspaceListCardProps) {
  return (
    <div
      className="flex cursor-pointer items-center w-full justify-between rounded-lg"
    >
      {/* Workspace Avatar */}
      
        <div className="relative w-[2rem] h-[2rem] shrink-0 overflow-hidden rounded-lg">
          <Image src={workspace.avatar.url || "/placeholder.svg"} alt={workspace.name} fill className="object-cover" />
        </div>

      {/* Workspace Name */}
      <span className="flex-1 text-sm font-medium text-foreground leading-tight ml-1 truncate">{workspace.name}</span>

      {/* Chevron */}
    </div>
  );
}