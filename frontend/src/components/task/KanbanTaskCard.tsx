import { Task } from "@/redux/services/task/task-model";
import { KanbanCard } from "../ui/shadcn-io/kanban";
import { Badge } from "../ui/badge";
import { KanbanTask } from "../common/Kanban";

interface KanbanTaskCardProps {
  task: KanbanTask;
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export default function KanbanTaskCard({
  task
}: KanbanTaskCardProps) {
  return (
    <KanbanCard column={task.column} id={task._id} key={task._id} name={task.name}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <p className="m-0 flex-1 font-medium text-sm">{task.name}</p>
        </div>
        <Badge
          variant="secondary"
          className="rounded-full w-8 h-8 bg-primary text-primary-foreground font-medium text-xs px-2 py-1"
        >
          {task.projectDetail?.name.charAt(0).toUpperCase()}    
        </Badge>
      </div>
      <p className="m-0 text-muted-foreground text-xs">
        {dateFormatter.format(new Date())} -{" "}
        {dateFormatter.format(new Date(task.dueDate))}
      </p>
    </KanbanCard>
  );
}
