import type { Task } from "../types/task";
import { clamp, daysBetweenInclusive, formatDateISO, parseISODate, startOfDay } from "./date";

export interface TimelineRange {
  start: Date;
  end: Date;
  totalDays: number;
}

export interface TimelineBar {
  taskId: string;
  left: number;
  width: number;
  startsOutsideRange: boolean;
  endsOutsideRange: boolean;
  isOverdue: boolean;
  isSingleDayMarker: boolean;
}

export const buildCurrentMonthRange = (now = new Date()): TimelineRange => {
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {
    start,
    end,
    totalDays: daysBetweenInclusive(start, end),
  };
};

export const dateToTimelineX = (date: Date, range: TimelineRange, pixelsPerDay: number): number => {
  const daysFromStart = daysBetweenInclusive(range.start, startOfDay(date)) - 1;
  const clampedDay = clamp(daysFromStart, 0, range.totalDays - 1);
  return clampedDay * pixelsPerDay;
};

export const getTodayLineX = (range: TimelineRange, pixelsPerDay: number, now = new Date()): number => {
  return dateToTimelineX(now, range, pixelsPerDay);
};

export const mapTaskToTimelineBar = (
  task: Task,
  range: TimelineRange,
  pixelsPerDay: number,
  now = new Date(),
): TimelineBar => {
  const due = parseISODate(task.dueDate);
  const start = task.startDate ? parseISODate(task.startDate) : due;
  const effectiveStart = startOfDay(start);
  const effectiveDue = startOfDay(due);

  const startsOutsideRange = effectiveStart < range.start;
  const endsOutsideRange = effectiveDue > range.end;

  const clampedStart = effectiveStart < range.start ? range.start : effectiveStart;
  const clampedEnd = effectiveDue > range.end ? range.end : effectiveDue;

  const left = dateToTimelineX(clampedStart, range, pixelsPerDay);
  const daySpan = Math.max(daysBetweenInclusive(clampedStart, clampedEnd), 1);
  const width = Math.max(daySpan * pixelsPerDay, pixelsPerDay);

  const isOverdue = effectiveDue < startOfDay(now) && task.status !== "done";
  const isSingleDayMarker = task.startDate === null;

  return {
    taskId: task.id,
    left,
    width,
    startsOutsideRange,
    endsOutsideRange,
    isOverdue,
    isSingleDayMarker,
  };
};

export const buildTimelineDays = (range: TimelineRange): Array<{ date: string; day: number }> => {
  const days: Array<{ date: string; day: number }> = [];

  for (let offset = 0; offset < range.totalDays; offset += 1) {
    const date = new Date(range.start);
    date.setDate(range.start.getDate() + offset);
    days.push({
      date: formatDateISO(date),
      day: date.getDate(),
    });
  }

  return days;
};
