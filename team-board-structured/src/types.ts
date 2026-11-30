export type TaskStatus = 'todo' | 'doing' | 'done';

export interface Task {
  id: string;
  title: string;
  assignee?: string;
  createdAt: string; // ISO string
  status: TaskStatus;
}
