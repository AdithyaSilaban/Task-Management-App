export const TASK_STATUSES = ["Todo", "In Progress", "Done"] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export interface User {
  id: number;
  name: string;
  username: string;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  deadline: string; // YYYY-MM-DD
  assignee: User;
}

export interface TaskInput {
  title: string;
  description: string;
  status: TaskStatus;
  deadline: string;
  assignee_id: number;
}