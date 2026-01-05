import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Project } from "../services/project/project-model";

interface InitialState {
  selectedProject: Project|null;
}

const initialState: InitialState = {
  selectedProject: null,
};

export const projectSlice = createSlice({
  name: "project",
  initialState,
  reducers: {
    setSelectedProject: (state, action: PayloadAction<Project | null>) => {
      state.selectedProject = action.payload;
    },
  },
});

export const { setSelectedProject } = projectSlice.actions;

export default projectSlice.reducer;