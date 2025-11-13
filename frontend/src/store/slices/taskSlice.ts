import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface AssignedUser {
  _id: string;
  name: string;
  email: string;
}

export interface Task {
  _id: string;
  title: string;
  description: string;
  status: "To Do" | "In Progress" | "Done";
  priority: "Low" | "Medium" | "High";
  dueDate: string | null;

  project: string;
  assignedTo: AssignedUser | null;
  createdBy: AssignedUser;
}

interface TaskState {
  tasks: Task[];
  total: number;
}

const initialState: TaskState = {
  tasks: [],
  total: 0,
};

const taskSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    setTasks: (
      state,
      action: PayloadAction<{ tasks: Task[]; total: number }>
    ) => {
      state.tasks = action.payload.tasks;
      state.total = action.payload.total;
    },

    addTask: (state, action: PayloadAction<Task>) => {
      state.tasks.unshift(action.payload);
    },

    updateTask: (state, action: PayloadAction<Task>) => {
      const index = state.tasks.findIndex((t) => t._id === action.payload._id);
      if (index !== -1) state.tasks[index] = action.payload;
    },

    deleteTask: (state, action: PayloadAction<string>) => {
      state.tasks = state.tasks.filter((t) => t._id !== action.payload);
    },
  },
});

export const { setTasks, addTask, updateTask: updateTaskState, deleteTask } =
  taskSlice.actions;

export default taskSlice.reducer;
