import type { Task, TaskPriority, TaskStatus, User } from "../types/task";
import { addDays, formatDateISO } from "../utils/date";

const TITLE_PREFIXES = [
  "Build",
  "Refactor",
  "Optimize",
  "Audit",
  "Review",
  "Design",
  "Fix",
  "Plan",
  "Implement",
  "Validate",
];

const TITLE_OBJECTS = [
  "Auth Flow",
  "Kanban Card",
  "Task Filters",
  "Timeline Grid",
  "Presence Badge",
  "Assignee Selector",
  "Sort Engine",
  "List Rendering",
  "State Slice",
  "Build Pipeline",
  "Performance Budget",
  "Date Mapper",
];

const STATUSES: TaskStatus[] = ["todo", "in_progress", "in_review", "done"];
const PRIORITIES: TaskPriority[] = ["critical", "high", "medium", "low"];

const ASSIGNEES: User[] = [
  { id: "u-1", name: "Maya Chen", color: "#0284c7" },
  { id: "u-2", name: "Aarav Mehta", color: "#ea580c" },
  { id: "u-3", name: "Priya Iyer", color: "#16a34a" },
  { id: "u-4", name: "Diego Silva", color: "#a21caf" },
  { id: "u-5", name: "Olivia Park", color: "#db2777" },
  { id: "u-6", name: "Noah Brown", color: "#4f46e5" },
];

const randomItem = <T,>(items: readonly T[], random: () => number): T => {
  return items[Math.floor(random() * items.length)] as T;
};

const randomInt = (min: number, max: number, random: () => number): number => {
  return Math.floor(random() * (max - min + 1)) + min;
};

const seededRng = (seed = 17): (() => number) => {
  let current = seed;
  return () => {
    current = (current * 9301 + 49297) % 233280;
    return current / 233280;
  };
};

const generateTitle = (random: () => number): string => {
  const prefix = randomItem(TITLE_PREFIXES, random);
  const object = randomItem(TITLE_OBJECTS, random);
  return `${prefix} ${object}`;
};

const pickAssigneeIds = (random: () => number): string[] => {
  const count = randomInt(1, 3, random);
  const pool = [...ASSIGNEES.map((assignee) => assignee.id)];
  const selected: string[] = [];

  for (let i = 0; i < count; i += 1) {
    const idx = randomInt(0, pool.length - 1, random);
    const next = pool.splice(idx, 1)[0];
    if (next) {
      selected.push(next);
    }
  }

  return selected;
};

interface SeedOptions {
  count?: number;
  seed?: number;
}

export interface SeedResult {
  users: User[];
  tasks: Task[];
}

export const generateSeedData = ({ count = 550, seed = 17 }: SeedOptions = {}): SeedResult => {
  const random = seededRng(seed);
  const now = new Date();

  const tasks: Task[] = Array.from({ length: count }, (_unused, index) => {
    const id = `task-${index + 1}`;
    const status = randomItem(STATUSES, random);
    const priority = randomItem(PRIORITIES, random);
    const createdAt = addDays(now, randomInt(-50, -5, random));

    const dueOffset = randomInt(-20, 30, random);
    const dueDateObj = addDays(now, dueOffset);

    const missingStartDate = random() < 0.18;
    const startOffset = randomInt(-15, -1, random);
    const startDateObj = missingStartDate ? null : addDays(dueDateObj, startOffset);

    return {
      id,
      title: generateTitle(random),
      status,
      priority,
      assigneeIds: pickAssigneeIds(random),
      startDate: startDateObj ? formatDateISO(startDateObj) : null,
      dueDate: formatDateISO(dueDateObj),
      createdAt: formatDateISO(createdAt),
      updatedAt: formatDateISO(addDays(createdAt, randomInt(1, 12, random))),
    };
  });

  return {
    users: ASSIGNEES,
    tasks,
  };
};

export default generateSeedData;
