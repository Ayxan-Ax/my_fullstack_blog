export interface User {
  id: number;
  email: string;
  username: string;
  role: "user" | "admin";
  createdAt: string;
  _count?: { posts: number };
}

export interface Post {
  id: number;
  title: string;
  content: string;
  imageUrl: string | null;
  published: boolean;
  authorId: number;
  author: {
    id: number;
    username: string;
  };
  createdAt: string;
  updatedAt: string;
}