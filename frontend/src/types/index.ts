export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
}

export interface Project {
  id: string;
  name: string;
  key: string;
  description: string;
  lead: User;
  members: User[];
  createdAt: string;
  updatedAt: string;
}

export interface Issue {
  id: string;
  key: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'peer-review' | 'done';
  priority: 'low' | 'medium' | 'high' | 'critical';
  type: 'story' | 'bug' | 'task' | 'epic';
  assignee?: User;
  reporter: User;
  project: Project;
  createdAt: string;
  updatedAt: string;
  comments: Comment[];
}

export interface Comment {
  id: string;
  text: string;
  author: User;
  createdAt: string;
  updatedAt: string;
}