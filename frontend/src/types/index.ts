export interface User {
  _id: string;
  name: string;
  email: string;
  avatar: string;
  createdAt?: string;
  updatedAt?: string;
}

export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  _id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  tags: string[];
  completed: boolean;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskStatistics {
  total: number;
  todo: number;
  inProgress: number;
  review: number;
  completed: number;
  pending: number;
  productivity: number; // completed / total percentage
}

export interface ActivityLog {
  _id: string;
  userId: string;
  action: string;
  details: string;
  timestamp: string;
}
