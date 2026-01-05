import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
} from "@dnd-kit/core";
import { restrictToWindowEdges } from "@dnd-kit/modifiers"; // ADD THIS IMPORT
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useGetWorkSpaceTasksQuery } from "@/redux/services/task/task-api";
import { useAppSelector } from "@/hooks/reduxHook";
import { Task } from "@/redux/services/task/task-model";
import { useChangeTaskStatusMutation } from "@/redux/services/task/task-api";
import { toast } from "sonner";
import { AppError } from "@/types/AppError";
import { useAuth } from "@/context/AuthContext";

type TaskStatus = "backlog" | "todo" | "in-progress" | "in-review" | "done";

interface Column {
  id: TaskStatus;
  title: string;
  color: string;
  titleColor: string;
}

const COLUMNS: Record<TaskStatus, Column> = {
  backlog: {
    id: "backlog",
    title: "Backlog",
    color: "bg-gray-100",
    titleColor: "text-gray-800",
  },
  todo: {
    id: "todo",
    title: "To Do",
    color: "bg-blue-100",
    titleColor: "text-blue-800",
  },
  "in-progress": {
    id: "in-progress",
    title: "In Progress",
    color: "bg-yellow-100",
    titleColor: "text-yellow-800",
  },
  "in-review": {
    id: "in-review",
    title: "In Review",
    color: "bg-purple-100",
    titleColor: "text-purple-800",
  },
  done: {
    id: "done",
    title: "Done",
    color: "bg-green-100",
    titleColor: "text-green-800",
  },
};

interface TaskCardProps {
  task: Task;
  isOverlay?: boolean;
  isLoading?: boolean;
}

function TaskCard({
  task,
  isOverlay = false,
  isLoading = false,
}: TaskCardProps) {
  const { user } = useAuth();
  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const { selectedProject } = useAppSelector((state) => state.project);
  const isDraggable =
    task.assignee === user?._id ||
    selectedWorkspace?.isOwner ||
    selectedProject?.owner === user?._id;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task._id,
    disabled: !isDraggable,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0 : 1, // CHANGED: 0 instead of 0.5
    cursor: isDragging ? "grabbing" : "grab",
  };

  if (isOverlay) {
    return (
      <div className="bg-card text-card-foreground p-4 rounded-lg shadow-xl border-2 border-primary rotate-3 cursor-grabbing">
        <h3 className="font-semibold mb-1 text-sm">{task.name}</h3>
        <p className="text-xs text-muted-foreground">{task.description}</p>
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`bg-card text-card-foreground p-4 rounded-lg shadow-sm border border-border hover:shadow-md transition-shadow touch-none relative ${
        !isDraggable
          ? "opacity-50 cursor-not-allowed"
          : "cursor-grab active:cursor-grabbing"
      } ${isLoading ? "blur-sm opacity-60 pointer-events-none" : ""}`}
    >
      <h3 className="font-semibold mb-1 text-sm">{task.name}</h3>
      <p className="text-xs text-muted-foreground">{task.description}</p>
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
        </div>
      )}
    </div>
  );
}

interface ColumnProps {
  column: Column;
  tasks: Task[];
  loadingTaskId: string | null;
}

function Column({ column, tasks, loadingTaskId }: ColumnProps) {
  const { setNodeRef } = useSortable({
    id: column.id,
    data: { type: "column" },
  });

  const taskIds=useMemo(()=>tasks.map((t)=>t._id),[tasks])

  return (
    <div className="flex flex-col h-full max-h-[700px] min-w-[144px] max-w-[200px]">
      <div className={`${column.color} p-3 rounded-t-lg border border-border`}>
        <h2 className="font-bold text-foreground flex items-center justify-between text-sm">
          <span className={`truncate ${column.titleColor}`}>
            {column.title}
          </span>
          <span className="text-xs font-normal bg-background text-foreground px-2 py-1 rounded ml-2 flex-shrink-0 border border-border">
            {tasks.length}
          </span>
        </h2>
      </div>
      <div
        ref={setNodeRef}
        className="bg-muted/30 p-3 rounded-b-lg min-h-[500px] max-h-full space-y-3 flex-1 overflow-y-auto border border-t-0 border-border thin-scrollbar"
      >
        <SortableContext
          items={taskIds}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <div key={task._id} className="relative">
              <TaskCard task={task} isLoading={loadingTaskId === task._id} />
            </div>
          ))}
        </SortableContext>
      </div>
    </div>
  );
}

export default function KanbanBoard({ projectId }: { projectId: string }) {
  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const {
    data: taskData,
    isLoading,
    isError,
  } = useGetWorkSpaceTasksQuery({
    workspaceId: selectedWorkspace?._id || "",
    project: projectId,
  });
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [loadingTaskId, setLoadingTaskId] = useState<string | null>(null);
  const prevTasksRef = useRef<Task[]>([]);
  const [changeStatus] = useChangeTaskStatusMutation();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // KEEP THIS
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    if (taskData?.data?.tasks) {
      setTasks(taskData.data.tasks);
    }
  }, [taskData]);

  const updateTaskStatus = async (
    taskId: string,
    newStatus: TaskStatus
  ): Promise<void> => {
    console.log("update task status", taskId, newStatus);
    setLoadingTaskId(taskId);

    try {
      await changeStatus({ status: newStatus, taskId }).unwrap();
      console.log(`Task ${taskId} updated to ${newStatus}`);
    } catch (error) {
      console.error("Failed to update task:", error);
      const errMsg = (error as AppError).data?.message;
      toast.error(errMsg, {
        description: new Date().toLocaleTimeString(),
      });
      setTasks(prevTasksRef.current);
    } finally {
      setLoadingTaskId(null);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    console.log("drag start", event);
    const { active } = event;
    const task = tasks?.find((t) => t._id === active.id);
    prevTasksRef.current = tasks!;
    setActiveTask(task!);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeTask = tasks?.find((t) => t._id === active.id);
    const overTask = tasks?.find((t) => t._id === over.id);

    if (!activeTask) return;

    const activeColumn = activeTask.status;
    const overColumn = overTask ? overTask.status : over.id;

    if (activeColumn === overColumn) {
      const columnTasks = tasks?.filter((t) => t.status === activeColumn);
      const activeIndex = columnTasks?.findIndex((t) => t._id === active.id);
      const overIndex = columnTasks?.findIndex((t) => t._id === over.id);

      if (activeIndex !== overIndex) {
        const reorderedTasks = arrayMove(
          columnTasks!,
          activeIndex!,
          overIndex!
        );
        const otherTasks = tasks?.filter((t) => t.status !== activeColumn);
        setTasks([...otherTasks!, ...reorderedTasks]);
      }
    } else {
      setTasks((prevTasks) =>
        prevTasks?.map((t) =>
          t._id === active.id ? { ...t, status: overColumn as TaskStatus } : t
        )!
      );
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    console.log("drag end", active, over);

    if (!over) {
      setActiveTask(null);
      return;
    }

    const tempActiveTask = tasks?.find((t) => t._id === active.id);
    const overTask = tasks?.find((t) => t._id === over.id);

    if (!tempActiveTask) {
      setActiveTask(null);
      return;
    }

    const newStatus = overTask ? overTask.status : (over.id as TaskStatus);
    console.log("active task", activeTask);
    console.log("new status", newStatus);

    if (activeTask?.status !== newStatus) {
      updateTaskStatus(active.id as string, newStatus);
    }

    setActiveTask(null);
  };

  const getTasksByStatus = (status: TaskStatus): Task[] => {
    return tasks?.filter((task) => task.status === status)!;
  };

  if (isError) {
    return null;
  }

  return (
    <div className="p-8 bg-background">
      {isLoading && <div className="max-w-7xl mx-auto">Loading...</div>}
      {!isLoading && tasks && (
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold text-foreground mb-8">
            Project Board
          </h1>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
            modifiers={[restrictToWindowEdges]} // ADD THIS
          >
            <div className="grid grid-flow-col auto-cols-[minmax(144px,200px)] gap-4 overflow-x-auto pb-4">
              <SortableContext items={Object.keys(COLUMNS)}>
                {Object.values(COLUMNS).map((column) => (
                  <Column
                    key={column.id}
                    column={column}
                    tasks={getTasksByStatus(column.id)}
                    loadingTaskId={loadingTaskId}
                  />
                ))}
              </SortableContext>
            </div>

            <DragOverlay
              adjustScale={true}
              dropAnimation={{
                duration: 200,
                easing: "cubic-bezier(0.18, 0.67, 0.6, 1.22)",
              }}
            >
              {activeTask ? <TaskCard task={activeTask} isOverlay /> : null}
            </DragOverlay>
          </DndContext>
        </div>
      )}
    </div>
  );
}