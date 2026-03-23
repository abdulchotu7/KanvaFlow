import { describe, expect, it } from "vitest";
import { buildCurrentMonthRange, dateToTimelineX, mapTaskToTimelineBar } from "./timeline";
import type { Task } from "../types/task";

const baseTask = (patch: Partial<Task>): Task => ({
  id: "task-1",
  title: "Task",
  status: "in_progress",
  priority: "high",
  assigneeIds: ["u-1"],
  startDate: "2026-03-10",
  dueDate: "2026-03-15",
  createdAt: "2026-03-01",
  updatedAt: "2026-03-02",
  ...patch,
});

describe("timeline utilities", () => {
  it("builds deterministic current month range", () => {
    const range = buildCurrentMonthRange(new Date("2026-03-12T10:00:00.000Z"));
    expect(range.totalDays).toBe(31);
    expect(range.start.getDate()).toBe(1);
    expect(range.end.getDate()).toBe(31);
  });

  it("maps date to pixel position", () => {
    const range = buildCurrentMonthRange(new Date("2026-03-12T10:00:00.000Z"));
    expect(dateToTimelineX(new Date("2026-03-01T00:00:00.000Z"), range, 40)).toBe(0);
    expect(dateToTimelineX(new Date("2026-03-02T00:00:00.000Z"), range, 40)).toBe(40);
  });

  it("maps missing start date to single-day marker", () => {
    const range = buildCurrentMonthRange(new Date("2026-03-12T10:00:00.000Z"));
    const bar = mapTaskToTimelineBar(baseTask({ startDate: null, dueDate: "2026-03-20" }), range, 40);
    expect(bar.isSingleDayMarker).toBe(true);
    expect(bar.width).toBe(40);
  });

  it("flags overdue tasks when not done", () => {
    const range = buildCurrentMonthRange(new Date("2026-03-12T10:00:00.000Z"));
    const bar = mapTaskToTimelineBar(
      baseTask({ dueDate: "2026-03-05", status: "in_progress" }),
      range,
      40,
      new Date("2026-03-12T10:00:00.000Z"),
    );
    expect(bar.isOverdue).toBe(true);
  });
});
