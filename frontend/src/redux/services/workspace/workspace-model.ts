import { Project } from "../project/project-model";
import { Task } from "../task/task-model";

export interface Workspace {
    _id: string;
    name: string;
    description: string;
    avatar:{
        public_id:string;
        url:string;
    }
    members: WorkspaceMember[];
    isOwner: boolean;
}

export interface WorkspacesResponse{
    statusCode:number;
    message:string;
    data:{
        workspaces:Workspace[];
    }
}

export interface WorkspaceMember{
    userId:string;
    userName:string;
    id:string
    role:string;
}

export interface WorkspaceInfoResponse{
    workspaceId:string;
}

export interface WorkspaceInfoResponse{
    statusCode:number;
    message:string;
    data:{
        workspace:{
            _id:string;
            name:string;
            description:string;
            avatar:{
                public_id:string;
                url:string;
            };
            members:WorkspaceMember[];
            isOwner:boolean;
            projects:Project[];
            tasks:Task[];
            totalProjects:number;
            totalTasks:number;
            completedTasks:number;
            overDueTasks:number;
            ownerInfo:{
                _id:string;
                userName:string;
                email:string;
                avatar:{
                    public_id:string;
                    url:string;
                };
            }
            onGoingTasks:Task[];
        };
    }
}

export interface WorkspaceUserResponse extends Response{
    data?:{
        user:{
            id:string;
            userId:string
            userName:string;
            email:string;
            role:'member'|'guest'|'owner';
        }
    }
}

export interface WorkspaceUserRequest{
    workspaceId:string;
    userId:string;
}

export interface CreateWorkspaceRequest{
    name:string;
    description:string;
    avatar?:File | null;
}

export interface CreateWorkspaceResponse extends Response{
    data?:{
        workspace:Workspace;
    }
}

export interface UpdateWorkspaceRequest{
    workspaceId:string;
    name:string;
    description:string;
}

export interface UpdateWorkspaceResponse extends Response{
    data?:{
        workspace:Workspace;
    }
}

export interface UploadWorkspaceAvatarRequest{
    workspaceId:string;
    formData:FormData;
}

export interface UploadWorkspaceAvatarResponse extends Response{
    data?:{
        workspace:Workspace;
    }
}


export interface WorkspaceInviteTokenResponse extends Response{
    data?:{
        token:string;
    }
}

export interface JoinWorkspaceRequest{
    inviteToken:string;
    workspaceId:string;
}

export interface JoinWorkspaceResponse extends Response{
    data?:{
        workspace:Workspace;
    }
}

export interface WorkspaceMemberRoleRequest{
    workspaceId:string;
    userId:string;
}

export interface WorkspaceMemberRoleResponse extends Response{
    data?:{
        role:'member'|'guest'|'owner';
    }
}

export interface ChangeMemberRoleRequest{
    workspaceId:string;
    memberId:string;
    role:'member'|'guest';
}

export interface ChangeMemberRoleResponse extends Response{
    data?:{
        workspace:Workspace;
    }
}

export interface RemoveMemberRequest{
    workspaceId:string;
    memberId:string;
}

export interface RemoveMemberResponse extends Response{
    data?:{
        workspace:Workspace;
    }
}