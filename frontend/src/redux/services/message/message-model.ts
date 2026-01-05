export interface Message {
  _id: string;
  sender: {
    _id: string;
    userName: string;
    email: string;
  };
  content: string;
  createdAt: string;
  project: string;
}

export interface GetProjectMsgsResponse {
  statusCode:number;
  message:string;
  data: {
    messages: Message[];
    paginateData: {
      totalDocs: number;
      limit: number;
      page: number;
      pages: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
    };
  };
}

export interface GetProjectMsgsRequest {
  projectId: string;
  page: number;
}
