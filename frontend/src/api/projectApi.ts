import { GetProjectsResponse } from "../models/projects";
import api from "./axios";


export const getAllProjectsApi = async (): Promise<GetProjectsResponse> => {
    return api.get("/projects");
  };

export const getProjectsApi = async ({
    page = 1,
    limit = 5,
    search = "",
    status = "",
    sortField = "createdAt",
    sortOrder = "desc",
  }): Promise<GetProjectsResponse> => {
    return api.get("/projects", {
      params: {
        page,
        limit,
        search,
        status,
        sortField,
        sortOrder,
      },
    });
  };
export const createProjectApi = (data: any) => api.post("/projects", data);
export const updateProjectApi = (id: string, data: any) => api.put(`/projects/${id}`, data);
export const deleteProjectApi = (id: string) => api.delete(`/projects/${id}`);

export const inviteMemberApi = (projectId: string, userId: string) =>
  api.post(`/projects/${projectId}/invite`, { userId });

export const acceptInviteApi = (projectId: string) =>
  api.post(`/projects/${projectId}/accept`);
