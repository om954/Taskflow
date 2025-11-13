import api from "./axios";

export const getActivityLogsApi = (projectId?: string) =>
  api.get(`/activities`, { params: { projectId } });
export const getTaskActivityApi = (taskId: string) =>
    api.get(`/activities/task/${taskId}`);