import {
  useGetWorkspacesQuery,
  useGetWorkspaceInfoMutation,
} from "@/redux/services/workspace/workspace-api";
import { useAppSelector, useAppDispatch } from "./reduxHook";
import { setWorkspaceInfoModified } from "@/redux/features/workspace-slice";
import { RootState } from "@/redux/store";
import { use, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";

export default function useWorkspace() {
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const { selectedWorkspace, isWorkspaceInfoModified } = useAppSelector(
    (state: RootState) => state.workspace
  );
  const {
    data: workspaceData,
    isLoading: isWorkspaceLoading,
    isError: isWorkspaceError,
    refetch: refetchWorkspaceData,
  } = useGetWorkspacesQuery();
  const [
    getWorkspaceInfo,
    {
      isLoading: isWorkspaceInfoLoading,
      data: workspaceInfoData,
      isError: isWorkspaceInfoError,
    },
  ] = useGetWorkspaceInfoMutation();

  useEffect(() => {
    if (selectedWorkspace || isWorkspaceInfoModified) {
      console.log(
        "Refetching workspace info for workspace:",
        selectedWorkspace?._id!
      );
      getWorkspaceInfo(selectedWorkspace?._id!);
      if (isWorkspaceInfoModified) {
        dispatch(setWorkspaceInfoModified(false));
      }
    }
  }, [selectedWorkspace, isWorkspaceInfoModified]);

  useEffect(() => {
    if (user?._id) {
      refetchWorkspaceData();
    }
  }, [user?._id]);

  return {
    workspaceData,
    isWorkspaceLoading,
    workspaceInfoData,
    isWorkspaceInfoLoading: isWorkspaceInfoLoading || isWorkspaceLoading,
    isWorkspaceInfoError: isWorkspaceInfoError || isWorkspaceError,
    isWorkspaceError,
  };
}
