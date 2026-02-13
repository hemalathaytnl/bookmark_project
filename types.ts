
export interface User {
  id: string;
  email: string;
  name: string;
  avatar: string;
}

export interface Bookmark {
  id: string;
  userId: string;
  url: string;
  title: string;
  description?: string;
  category?: string;
  createdAt: number;
}

export enum AppStatus {
  UNAUTHENTICATED = 'unauthenticated',
  AUTHENTICATING = 'authenticating',
  AUTHENTICATED = 'authenticated'
}
