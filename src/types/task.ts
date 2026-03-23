export type TaskStatus = "todo" | "in_progress" | "in_review" | "done";

export type TaskPriority = "critical" | "high" | "medium" | "low";

export type SortKey = "title" | "priority" | "dueDate";

export type SortDirection = "asc" | "desc";

export interface User {
  id: string;
  name: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeIds: string[];
  startDate: string | null;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface TasksState {
  byId: Record<string, Task>;
  allIds: string[];
}

export interface DateRangeFilter {
  from: string | null;
  to: string | null;
}

export interface Filters {
  statuses: TaskStatus[];
  priorities: TaskPriority[];
  assigneeIds: string[];
  dueDateRange: DateRangeFilter;
}

export interface UserPresence {
  userId: string;
  taskId: string | null;
  mode: "viewing" | "editing";
  updatedAt: number;
}

export interface UserPresencesState {
  byUserId: Record<string, UserPresence>;
  activeUserIds: string[];
}

export interface SortState {
  key: SortKey;
  direction: SortDirection;
}
