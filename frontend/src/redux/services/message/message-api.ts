import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/lib/baseQuery";
import { GetProjectMembersResponse } from "../project/project-model";
import { GetProjectMsgsRequest, GetProjectMsgsResponse } from "./message-model";

export const messageApi = createApi({
  reducerPath: "messageApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Message"],
  endpoints: (builder) => ({
    getProjectMessages: builder.query<GetProjectMsgsResponse, GetProjectMsgsRequest>({
      query: ({ projectId,page }) => ({
        url: `/message/${projectId}/messages?page=${page}`,
        method: "GET",
      }),
      providesTags: (result,err,arg) => {
        const projectId = arg.projectId;
        return [{ type: "Message", id: projectId }];
      },
    }),
    deleteMessage: builder.mutation<void, string>({
      query: (messageId) => ({
        url: `/message/${messageId}`,
        method: "DELETE",
      }),
    }),
  }),
});

export const { useGetProjectMessagesQuery,useDeleteMessageMutation } = messageApi;