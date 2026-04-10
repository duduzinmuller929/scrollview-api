export type CreateContentType = {
  id: string;
  projectId: string;
  type: string;
  content: string;
};

export type UpdateContentType = {
  id: string;
  projectId?: string;
  type?: string;
  content?: string;
};
