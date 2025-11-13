import api from "./axios";
export const fetchTasksApi = (params: any) =>
  api.get("/tasks", { params });

export const createTaskApi = (data: any) =>
  api.post("/tasks", data);

// export const updateTaskApi = (id: string, data: any) =>
//   api.put(`/tasks/${id}`, data);

// export const deleteTaskApi = (id: string) =>
//   api.delete(`/tasks/${id}`);

// export const updateTaskStatusApi = (id: string, status: string) =>
//   api.patch(`/tasks/${id}/status`, { status });
export const getTasksByProjectApi = async (projectId: string) => {
    try {
      const response = await api.get(`/tasks/${projectId}`);
      return response.data.tasks;  // Return the list of tasks
    } catch (error) {
      console.error("Error fetching tasks for the project:", error);
      throw new Error("Failed to fetch tasks for the project");
    }
  };
  
//   export const createTaskApi = (projectId: string, data: any) =>
//     api.post(`/tasks/${projectId}`, data);
  
  export const updateTaskApi = (taskId: string, data: any) =>
    api.put(`/tasks/${taskId}`, data);
  
  export const deleteTaskApi = (taskId: string) =>
    api.delete(`/tasks/${taskId}`);