export interface Member {
  _id: string;
  name: string;
  email: string;
}

export interface Owner extends Member {
  role: string;
}

export interface Project {
  _id: string;
  name: string;
  description: string;
  status: "Active" | "Completed" | "On Hold";
  startDate: string;
  endDate: string;

  owner: Owner;
  members: Member[];
  invitations: string[];
}

export interface GetProjectsResponse {
  data: {
    data: Project[];
    total: number;
    page: number;
    limit: number;
  };
}
