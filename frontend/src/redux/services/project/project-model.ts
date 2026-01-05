import { Response } from "../auth/auth-model";

export interface Project{
    _id:string;
    name:string;
    description:string;
    workspace:string;
    owner:{
        _id:string;
        userName:string;
        email:string;
    }
    dueDate:string;
    members:string[];
}

export interface CreateProjectRequest{
    name:string;
    description:string;
    workspaceId:string;
}

export interface UpdateProjectRequest{
    projectId:string;
    name:string;
    description:string;
}

export interface CreateProjectRespose extends Response{
    data?:{
        project:Project;
    }
}

export interface GetProjectRequest{
    projectId:string;
}

export interface GetProjectResponse extends Response{
    data?:{
        project:Project;
    }
}


export interface GetProjectMembersRequest{
    projectId:string;
}

export interface AddProjectMemberRequest{
    projectId:string
    members:string[]
}


export interface GetProjectMembersResponse extends Response{
    data:{
        members:{
            _id:string;
            email:string;
            userName:string;
        }[]
    }
}

export interface DeleteProjectMemberRequest{
    projectId:string;
    memberId:string;
}