import type { TaskPriority } from "../types/task";
import { MS_PER_DAY, parseISODate, startOfDay } from "./date";

export const PRIORITY_LABEL: Record<TaskPriority, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

export const PRIORITY_CLASSNAME: Record<TaskPriority, string> = {
  critical: "bg-rose-100 text-rose-700 border-rose-200",
  high: "bg-amber-100 text-amber-700 border-amber-200",
  medium: "bg-sky-100 text-sky-700 border-sky-200",
  low: "bg-emerald-100 text-emerald-700 border-emerald-200",
};

export const PRIORITY_BAR_CLASSNAME: Record<TaskPriority, string> = {
  critical: "bg-rose-500",
  high: "bg-amber-500",
  medium: "bg-sky-500",
  low: "bg-emerald-500",
};

export const STATUS_LABEL = {
  todo: "To Do",
  in_progress: "In Progress",
  in_review: "In Review",
  done: "Done",
} as const;

export const formatDueDateLabel = (dueDateIso: string, now = new Date()): string => {
  const due = startOfDay(parseISODate(dueDateIso));
  const today = startOfDay(now);
  const dayDiff = Math.floor((due.getTime() - today.getTime()) / MS_PER_DAY);

  if (dayDiff === 0) {
    return "Due Today";
  }

  if (dayDiff < -7) {
    return `${Math.abs(dayDiff)} days overdue`;
  }

  return due.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
};

export const isOverdue = (dueDateIso: string, now = new Date()): boolean => {
  const due = startOfDay(parseISODate(dueDateIso));
  return due.getTime() < startOfDay(now).getTime();
};
