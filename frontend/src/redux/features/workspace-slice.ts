import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Workspace } from "../services/workspace/workspace-model";

interface InitialState {
  isWorkspaceInfoModified: boolean;
  selectedWorkspace: Workspace|null;
}

const initialState: InitialState = {
  isWorkspaceInfoModified: false,
  selectedWorkspace: null,
};

export const workspaceSlice = createSlice({
  name: "workspace",
  initialState,
  reducers: {
    setSelectedWorkspace: (state, action: PayloadAction<Workspace | null>) => {
      state.selectedWorkspace = action.payload;
    },
    setWorkspaceInfoModified: (state,action:PayloadAction<boolean>) => {
      state.isWorkspaceInfoModified = action.payload;
    },
  },
});

export const { setSelectedWorkspace,setWorkspaceInfoModified } = workspaceSlice.actions;

export default workspaceSlice.reducer;