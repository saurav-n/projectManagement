import { createApi } from "@reduxjs/toolkit/query/react";
import {
  ChangeTaskStatusRequest,
  ChangeTaskStatusResponse,
  DeleteTaskRequest,
  DeleteTaskResponse,
  Task,
  UpdateTaskRequest,
  UpdateTaskResponse,
} from "./task-model";
import {
  CreateTaskRequest,
  CreateTaskResponse,
  GetWormspaceTasksRequest,
  GetWorkspaceTasksResponse,
} from "./task-model";
import { z } from "zod";
import { CreateTaskSchema } from "@/schema/CreateTask";
import { baseQueryWithReauth } from "@/lib/baseQuery";
export const taskApi = createApi({
  reducerPath: "taskApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Task"],
  endpoints: (builder) => ({
    createTask: builder.mutation<CreateTaskResponse, CreateTaskRequest>({
      query: ({ workspaceId, ...body }) => {
        return { url: `/task/${workspaceId}`, method: "POST", body: body };
      },
      invalidatesTags: ["Task"],
    }),
    getWorkSpaceTasks: builder.query<
      GetWorkspaceTasksResponse,
      GetWormspaceTasksRequest
    >({
      query: (args) => {
        const { workspaceId, ...queryParams } = args;
        console.log("original query params", queryParams);
        const filteredQueryParms = Object.fromEntries(
          Object.entries(queryParams).filter(
            ([_, v]) => v !== undefined && v !== null
          )
        );
        console.log("query params", filteredQueryParms);
        return {
          url: `/task/workspace/${workspaceId}`,
          method: "GET",
          params: filteredQueryParms,
        };
      },
      providesTags: ["Task"],
    }),
    updateTask: builder.mutation<UpdateTaskResponse, UpdateTaskRequest>({
      query: ({ taskId, ...body }) => {
        return { url: `/task/${taskId}`, method: "PUT", body: body };
      },
      invalidatesTags: ["Task"],
    }),
    deleteTask: builder.mutation<DeleteTaskResponse, DeleteTaskRequest>({
      query: ({ taskId }) => {
        return { url: `/task/${taskId}`, method: "DELETE" };
      },
      invalidatesTags: ["Task"],
    }),
    changeTaskStatus: builder.mutation<
      ChangeTaskStatusResponse,
      ChangeTaskStatusRequest
    >({
      query: ({ taskId, ...body }) => {
        return { url: `/task/${taskId}`, method: "PATCH", body: body };
      },
      invalidatesTags: ["Task"],
    }),
  }),
});

export const {
  useCreateTaskMutation,
  useGetWorkSpaceTasksQuery,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
  useChangeTaskStatusMutation,
} = taskApi;
