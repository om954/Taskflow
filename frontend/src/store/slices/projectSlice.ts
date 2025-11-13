import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Project } from "../../models/projects";


interface ProjectState {
  projects: Project[];
  selectedProjectId: string | null;
}

const initialState: ProjectState = {
  projects: [],
  selectedProjectId: null,
};

const projectSlice = createSlice({
  name: "projects",
  initialState,
  reducers: {
    setProjects: (state, action: PayloadAction<Project[]>) => {
      state.projects = action.payload;
    },
    addProject: (state, action: PayloadAction<Project>) => {
      state.projects.push(action.payload);
    },
    updateProject: (state, action: PayloadAction<Project>) => {
      const index = state.projects.findIndex((p) => p._id === action.payload._id);
      if (index !== -1) state.projects[index] = {...action.payload};
    },
    deleteProject: (state, action: PayloadAction<string>) => {
      state.projects = state.projects.filter((p) => p._id !== action.payload);
    },
     setSelectedProjectId: (state, action: PayloadAction<string | null>) => {
      state.selectedProjectId = action.payload;
    },
  },
});

export const { setProjects, addProject, updateProject, deleteProject, setSelectedProjectId } =
  projectSlice.actions;

export default projectSlice.reducer;
