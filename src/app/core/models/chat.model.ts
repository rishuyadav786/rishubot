export interface Folder {
  id: string;
  name: string;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  pinned: boolean;
  folderId: string | null;
}
