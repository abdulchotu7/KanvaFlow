import { create } from "zustand";
import type {
  Filters,
  SortState,
  Task,
  TaskPriority,
  TaskStatus,
  TasksState,
  UserPresence,
  UserPresencesState,
} from "../types/task";
import { endOfDay, parseISODate, startOfDay } from "../utils/date";

const EMPTY_FILTERS: Filters = {
  statuses: [],
  priorities: [],
  assigneeIds: [],
  dueDateRange: { from: null, to: null },
};

const DEFAULT_SORT: SortState = {
  key: "dueDate",
  direction: "asc",
};

const VALID_STATUSES: TaskStatus[] = ["todo", "in_progress", "in_review", "done"];
const VALID_PRIORITIES: TaskPriority[] = ["critical", "high", "medium", "low"];

const normalizeTasks = (tasks: Task[]): TasksState => {
  const byId: Record<string, Task> = {};
  const allIds: string[] = [];

  for (const task of tasks) {
    byId[task.id] = task;
    allIds.push(task.id);
  }

  return { byId, allIds };
};

const toQueryParams = (filters: Filters): URLSearchParams => {
  const params = new URLSearchParams();

  if (filters.statuses.length > 0) {
    params.set("status", filters.statuses.join(","));
  }
  if (filters.priorities.length > 0) {
    params.set("priority", filters.priorities.join(","));
  }
  if (filters.assigneeIds.length > 0) {
    params.set("assignee", filters.assigneeIds.join(","));
  }
  if (filters.dueDateRange.from) {
    params.set("from", filters.dueDateRange.from);
  }
  if (filters.dueDateRange.to) {
    params.set("to", filters.dueDateRange.to);
  }

  return params;
};

const parseFiltersFromSearch = (search: string): Filters => {
  const params = new URLSearchParams(search);

  const statuses = (params.get("status") ?? "")
    .split(",")
    .filter((v): v is TaskStatus => VALID_STATUSES.includes(v as TaskStatus));

  const priorities = (params.get("priority") ?? "")
    .split(",")
    .filter((v): v is TaskPriority => VALID_PRIORITIES.includes(v as TaskPriority));

  const assigneeIds = (params.get("assignee") ?? "").split(",").filter(Boolean);

  const from = params.get("from");
  const to = params.get("to");

  return {
    statuses,
    priorities,
    assigneeIds,
    dueDateRange: {
      from: from || null,
      to: to || null,
    },
  };
};

const hasActiveFilters = (filters: Filters): boolean => {
  return (
    filters.statuses.length > 0 ||
    filters.priorities.length > 0 ||
    filters.assigneeIds.length > 0 ||
    filters.dueDateRange.from !== null ||
    filters.dueDateRange.to !== null
  );
};

type UrlSyncMode = "replace" | "push";

type FiltersPatch = Partial<Omit<Filters, "dueDateRange">> & {
  dueDateRange?: Partial<Filters["dueDateRange"]>;
};

export interface ProjectStoreState {
  tasks: TasksState;
  filters: Filters;
  userPresences: UserPresencesState;
  sort: SortState;

  setTasks: (tasks: Task[]) => void;
  upsertTask: (task: Task) => void;
  updateTask: (taskId: string, patch: Partial<Omit<Task, "id">>) => void;
  removeTask: (taskId: string) => void;

  setFilters: (patch: FiltersPatch) => void;
  clearFilters: () => void;
  hydrateFiltersFromUrl: (search: string) => void;
  syncFiltersToUrl: (mode?: UrlSyncMode) => void;

  setSort: (next: SortState) => void;

  setUserPresence: (presence: UserPresence) => void;
  removeUserPresence: (userId: string) => void;

  registerUrlListener: () => () => void;
}

export const useProjectStore = create<ProjectStoreState>((set, get) => ({
  tasks: { byId: {}, allIds: [] },
  filters: { ...EMPTY_FILTERS },
  userPresences: { byUserId: {}, activeUserIds: [] },
  sort: DEFAULT_SORT,

  setTasks: (tasks) => {
    set({ tasks: normalizeTasks(tasks) });
  },

  upsertTask: (task) => {
    set((state) => {
      const exists = state.tasks.byId[task.id] !== undefined;
      return {
        tasks: {
          byId: {
            ...state.tasks.byId,
            [task.id]: task,
          },
          allIds: exists ? state.tasks.allIds : [...state.tasks.allIds, task.id],
        },
      };
    });
  },

  updateTask: (taskId, patch) => {
    set((state) => {
      const target = state.tasks.byId[taskId];
      if (!target) {
        return state;
      }

      return {
        tasks: {
          ...state.tasks,
          byId: {
            ...state.tasks.byId,
            [taskId]: {
              ...target,
              ...patch,
              updatedAt: new Date().toISOString(),
            },
          },
        },
      };
    });
  },

  removeTask: (taskId) => {
    set((state) => {
      if (!state.tasks.byId[taskId]) {
        return state;
      }

      const { [taskId]: _removed, ...nextById } = state.tasks.byId;
      return {
        tasks: {
          byId: nextById,
          allIds: state.tasks.allIds.filter((id) => id !== taskId),
        },
      };
    });
  },

  setFilters: (patch) => {
    set((state) => {
      const merged: Filters = {
        ...state.filters,
        ...patch,
        dueDateRange: {
          ...state.filters.dueDateRange,
          ...(patch.dueDateRange ?? {}),
        },
      };
      return { filters: merged };
    });
  },

  clearFilters: () => {
    set({ filters: { ...EMPTY_FILTERS } });
  },

  hydrateFiltersFromUrl: (search) => {
    const parsed = parseFiltersFromSearch(search);
    set({ filters: parsed });
  },

  syncFiltersToUrl: (mode = "replace") => {
    if (typeof window === "undefined") {
      return;
    }
    const params = toQueryParams(get().filters);
    const nextSearch = params.toString() ? `?${params.toString()}` : "";
    const currentSearch = window.location.search;

    if (nextSearch === currentSearch) {
      return;
    }

    const next = `${window.location.pathname}${nextSearch}`;

    if (mode === "push") {
      window.history.pushState(null, "", next);
      return;
    }
    window.history.replaceState(null, "", next);
  },

  setSort: (next) => {
    set({ sort: next });
  },

  setUserPresence: (presence) => {
    set((state) => {
      const exists = state.userPresences.byUserId[presence.userId] !== undefined;
      return {
        userPresences: {
          byUserId: {
            ...state.userPresences.byUserId,
            [presence.userId]: presence,
          },
          activeUserIds: exists
            ? state.userPresences.activeUserIds
            : [...state.userPresences.activeUserIds, presence.userId],
        },
      };
    });
  },

  removeUserPresence: (userId) => {
    set((state) => {
      if (!state.userPresences.byUserId[userId]) {
        return state;
      }
      const { [userId]: _removed, ...nextByUserId } = state.userPresences.byUserId;
      return {
        userPresences: {
          byUserId: nextByUserId,
          activeUserIds: state.userPresences.activeUserIds.filter((id) => id !== userId),
        },
      };
    });
  },

  registerUrlListener: () => {
    if (typeof window === "undefined") {
      return () => undefined;
    }

    const onPopState = (): void => {
      get().hydrateFiltersFromUrl(window.location.search);
    };

    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
    };
  },
}));

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

const taskPassesFilters = (task: Task, filters: Filters): boolean => {
  if (filters.statuses.length > 0 && !filters.statuses.includes(task.status)) {
    return false;
  }

  if (filters.priorities.length > 0 && !filters.priorities.includes(task.priority)) {
    return false;
  }

  if (
    filters.assigneeIds.length > 0 &&
    !filters.assigneeIds.some((assigneeId) => task.assigneeIds.includes(assigneeId))
  ) {
    return false;
  }

  if (filters.dueDateRange.from || filters.dueDateRange.to) {
    const due = parseISODate(task.dueDate);
    if (filters.dueDateRange.from) {
      const from = startOfDay(parseISODate(filters.dueDateRange.from));
      if (due < from) {
        return false;
      }
    }
    if (filters.dueDateRange.to) {
      const to = endOfDay(parseISODate(filters.dueDateRange.to));
      if (due > to) {
        return false;
      }
    }
  }

  return true;
};

const compareBySort = (a: Task, b: Task, sort: SortState): number => {
  let value = 0;
  switch (sort.key) {
    case "title": {
      value = a.title.localeCompare(b.title);
      break;
    }
    case "priority": {
      value = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      break;
    }
    case "dueDate":
    default: {
      value = parseISODate(a.dueDate).getTime() - parseISODate(b.dueDate).getTime();
      break;
    }
  }

  return sort.direction === "asc" ? value : value * -1;
};

export const selectTaskEntities = (state: ProjectStoreState): Record<string, Task> => state.tasks.byId;

export const selectHasActiveFilters = (state: ProjectStoreState): boolean => hasActiveFilters(state.filters);

export const selectTasksByStatus =
  (status: TaskStatus) =>
  (state: ProjectStoreState): Task[] => {
    const out: Task[] = [];
    const { byId, allIds } = state.tasks;

    for (const id of allIds) {
      const task = byId[id];
      if (!task || task.status !== status || !taskPassesFilters(task, state.filters)) {
        continue;
      }
      out.push(task);
    }

    return out;
  };

export const selectFilteredSortedTasks = (state: ProjectStoreState): Task[] => {
  const { byId, allIds } = state.tasks;
  const collected: Task[] = [];

  for (const id of allIds) {
    const task = byId[id];
    if (!task || !taskPassesFilters(task, state.filters)) {
      continue;
    }
    collected.push(task);
  }

  collected.sort((a, b) => compareBySort(a, b, state.sort));
  return collected;
};

export const selectPresencesByTaskId = (state: ProjectStoreState): Record<string, UserPresence[]> => {
  const grouped: Record<string, UserPresence[]> = {};
  for (const userId of state.userPresences.activeUserIds) {
    const presence = state.userPresences.byUserId[userId];
    if (!presence?.taskId) {
      continue;
    }
    const list = grouped[presence.taskId] ?? [];
    list.push(presence);
    grouped[presence.taskId] = list;
  }
  return grouped;
};

export const selectPresencesForTask =
  (taskId: string) =>
  (state: ProjectStoreState): UserPresence[] => {
    const out: UserPresence[] = [];
    for (const userId of state.userPresences.activeUserIds) {
      const presence = state.userPresences.byUserId[userId];
      if (presence?.taskId === taskId) {
        out.push(presence);
      }
    }
    return out;
  };

export const useTasksByStatus = (status: TaskStatus): Task[] => {
  return useProjectStore(selectTasksByStatus(status));
};

export const useFilteredSortedTasks = (): Task[] => {
  return useProjectStore(selectFilteredSortedTasks);
};

export const useHasActiveFilters = (): boolean => {
  return useProjectStore(selectHasActiveFilters);
};
