import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/lib/baseQuery";
import {
  Project,
  CreateProjectRequest,
  CreateProjectRespose,
  GetProjectResponse,
  GetProjectRequest,
  UpdateProjectRequest,
  GetProjectMembersRequest,
  GetProjectMembersResponse,
  DeleteProjectMemberRequest,
  AddProjectMemberRequest,
} from "./project-model";
import { get } from "http";
import { add } from "date-fns";

export const projectApi = createApi({
  reducerPath: "projectApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Project","ProjectMember"],
  endpoints: (builder) => ({
    createProject: builder.mutation<CreateProjectRespose, CreateProjectRequest>(
      {
        query: ({ workspaceId, ...body }) => ({
          url: `/project/${workspaceId}`,
          method: "POST",
          body,
        }),
      }
    ),
    getProject: builder.query<GetProjectResponse, GetProjectRequest>({
      query: ({ projectId }) => ({
        url: `/project/${projectId}`,
        method: "GET",
      }),
      providesTags: (result) => {
        const projectId = result?.data?.project._id;
        return [{ type: "Project", id: projectId }];
      },
    }),
    updateProject: builder.mutation<Project, UpdateProjectRequest>({
      query: ({ projectId, ...body }) => ({
        url: `/project/${projectId}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (result, error, arg) => [
        { type: "Project", id: arg.projectId },
      ],
    }),
    deleteProject: builder.mutation<Project, string>({
      query: (projectId) => ({
        url: `/project/${projectId}`,
        method: "DELETE",
      }),
    }),
    getProjectMembers: builder.query<
      GetProjectMembersResponse,
      GetProjectMembersRequest
    >({
      query: ({ projectId }) => ({
        url: `/project/${projectId}/members`,
        method: "GET",
      }),
      providesTags:["ProjectMember"]
    }),
    addProjectMember: builder.mutation<void, AddProjectMemberRequest>({
        query: ({ projectId, members }) => ({
            url: `/project/${projectId}/members`,
            method: "PATCH",
            body:{members}
        }),
        invalidatesTags:["ProjectMember"]
    }),
    deleteProjectMember: builder.mutation<void, DeleteProjectMemberRequest>({
        query: ({ projectId, memberId }) => ({
            url: `/project/${projectId}/members/${memberId}`,
            method: "DELETE",
        }),
        invalidatesTags:["ProjectMember"]
    })
  }),
});

export const {
  useCreateProjectMutation,
  useGetProjectQuery,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useGetProjectMembersQuery,
  useAddProjectMemberMutation,
  useDeleteProjectMemberMutation
} = projectApi;
