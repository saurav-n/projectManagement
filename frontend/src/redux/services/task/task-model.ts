import { Response } from "@/redux/services/auth/auth-model";

export interface Task{
    _id:string;
    name:string;
    description:string;
    dueDate:string;
    status:'backlog' | 'in-progress' | 'done'|'todo'|'in-review';
    assignee:string;
    project:string;
    workspace:string;
    owner:string;
    daysRemaining:number;
    projectName:string;
    projectDetail?:{
        _id:string;
        name:string;
        owner:string;
    },
    assigneeDetail?:{
        _id:string;
        userName:string;
        email:string;
    },
    createdAt:Date;
    updatedAt:Date;
}

export interface CreateTaskRequest{
    name:string;
    description:string;
    dueDate:string;
    assigneeId:string;
    projectId:string;
    workspaceId:string;
}

export interface CreateTaskResponse extends Response{
    data?:{
        task:Task;
    }
}

export interface GetWormspaceTasksRequest{
    workspaceId:string;
    status?:string;
    assignee?:string;
    dueDate?:string;
    project?:string;
    limit?:number;
    page?:number;
    sortBy?:string;
}

export interface GetWorkspaceTasksResponse extends Response{
    data?:{
        tasks:Task[];
        paginateData:{
            totalDocs:number;
            limit:number;
            page:number;
            totalPages:number;
            pagingCounter:number;
            hasPrevPage:boolean;
            hasNextPage:boolean;
            prevPage:number | null;
            nextPage:number | null;
        }
    },
}

export interface UpdateTaskRequest{
    taskId:string;
    name:string;
    description:string;
    dueDate:string;
    assigneeId:string;
    projectId:string;
}

export interface UpdateTaskResponse extends Response{
    data?:{
        task:Task;
    }
}

export interface DeleteTaskRequest{
    taskId:string;
}

export interface DeleteTaskResponse extends Response{
    data?:{
    message:string;
    }
}

export interface ChangeTaskStatusRequest{
    taskId:string;
    status:'backlog' | 'in-progress' | 'done'|'todo'|'in-review';
}

export interface ChangeTaskStatusResponse extends Response{
    data?:{
        task:Task;
    }
}

