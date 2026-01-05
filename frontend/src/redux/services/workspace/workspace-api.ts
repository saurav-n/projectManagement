import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/lib/baseQuery";
import {
  WorkspacesResponse,
  WorkspaceInfoResponse,
  WorkspaceUserResponse,
  WorkspaceUserRequest,
  CreateWorkspaceRequest,
  CreateWorkspaceResponse,
  UploadWorkspaceAvatarRequest,
  UploadWorkspaceAvatarResponse,
  UpdateWorkspaceResponse,
  UpdateWorkspaceRequest,
  WorkspaceInviteTokenResponse,
  JoinWorkspaceResponse,
  JoinWorkspaceRequest,
  WorkspaceMemberRoleResponse,
  WorkspaceMemberRoleRequest,
  ChangeMemberRoleResponse,
  ChangeMemberRoleRequest,
  RemoveMemberResponse,
  RemoveMemberRequest,
} from "./workspace-model";
import { join } from "path";

export const workspaceApi = createApi({
  reducerPath: "workspaceApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Workspace", "WorkspaceRole","WorkspaceMember"],
  endpoints: (builder) => ({
    getWorkspaces: builder.query<WorkspacesResponse, void>({
      query: () => ({
        url: "/workspace",
      }),
      providesTags: ["Workspace"],
    }),
    getWorkspaceInfo: builder.mutation<WorkspaceInfoResponse, string>({
      query: (workspaceId) => ({
        url: `/workspace/${workspaceId}`,
        method: "GET",
      }),
    }),
    getWorkspaceUser: builder.query<
      WorkspaceUserResponse,
      WorkspaceUserRequest
    >({
      query: ({ workspaceId, userId }) => ({
        url: `/workspace/${workspaceId}/${userId}/getMember`,
        method: "GET",
      }),
      providesTags: ["WorkspaceMember"],
    }),
    createWorkspace: builder.mutation<
      CreateWorkspaceResponse,
      CreateWorkspaceRequest
    >({
      query: (body) => {
        console.log(body);
        return {
          url: "/workspace",
          method: "POST",
          body: body,
        };
      },
      invalidatesTags: ["Workspace"],
    }),
    uploadWorkspaceAvatar: builder.mutation<
      UploadWorkspaceAvatarResponse,
      UploadWorkspaceAvatarRequest
    >({
      query: ({ workspaceId, formData }) => {
        // console.log(workspaceId, avatar);
        return {
          url: `/workspace/${workspaceId}/avatar`,
          method: "PATCH",
          body: formData,
        };
      },
      invalidatesTags: ["Workspace"],
    }),
    updateWorkspace: builder.mutation<
      UpdateWorkspaceResponse,
      UpdateWorkspaceRequest
    >({
      query: ({ workspaceId, ...body }) => {
        return {
          url: `/workspace/${workspaceId}`,
          method: "PATCH",
          body,
        };
      },
      invalidatesTags: ["Workspace"],
    }),
    deleteWorkspace: builder.mutation<void, string>({
      query: (workspaceId) => ({
        url: `/workspace/${workspaceId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Workspace"],
    }),
    getWorkspaceInviteToken: builder.query<
      WorkspaceInviteTokenResponse,
      string
    >({
      query: (workspaceId) => ({
        url: `/workspace/${workspaceId}/invite-token`,
        method: "GET",
      }),
    }),
    joinWorkspace: builder.mutation<
      JoinWorkspaceResponse,
      JoinWorkspaceRequest
    >({
      query: ({ inviteToken, workspaceId }) => {
        console.log(inviteToken, workspaceId);
        return {
          url: `/workspace/${workspaceId}/join`,
          method: "PATCH",
          body: { inviteToken },
        };
      },
      invalidatesTags: ["Workspace"],
    }),
    getUserRole: builder.query<
      WorkspaceMemberRoleResponse,
      WorkspaceMemberRoleRequest
    >({
      query: ({ workspaceId, userId }) => {
        console.log('refetching role data')
        return {
          url: `/workspace/${workspaceId}/${userId}/role`,
          method: "GET",
        };
      },
      providesTags: ["WorkspaceRole"],
    }),
    changeMemberRole: builder.mutation<
      ChangeMemberRoleResponse,
      ChangeMemberRoleRequest
    >({
      query: ({ workspaceId,...body }) => {
        return {
          url: `/workspace/${workspaceId}/change-role`,
          method: "PATCH",
          body,
        };
      },
      invalidatesTags: ["WorkspaceMember"],
    }),
    removeMember: builder.mutation<
      RemoveMemberResponse,
      RemoveMemberRequest
    >({
      query: ({ workspaceId, memberId }) => {
        return {
          url: `/workspace/${workspaceId}/removeMember/${memberId}`,
          method: "PATCH",
        };
      },
      invalidatesTags: ["WorkspaceMember"],
    }),
  }),
});

export const {
  useGetWorkspacesQuery,
  useGetWorkspaceInfoMutation,
  useGetWorkspaceUserQuery,
  useCreateWorkspaceMutation,
  useUploadWorkspaceAvatarMutation,
  useUpdateWorkspaceMutation,
  useDeleteWorkspaceMutation,
  useGetWorkspaceInviteTokenQuery,
  useJoinWorkspaceMutation,
  useGetUserRoleQuery,
  useChangeMemberRoleMutation,
  useRemoveMemberMutation,
} = workspaceApi;
