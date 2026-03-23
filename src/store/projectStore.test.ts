import { beforeEach, describe, expect, it, vi } from "vitest";
import { generateSeedData } from "../data/seed";
import {
  selectFilteredSortedTasks,
  selectTasksByStatus,
  useProjectStore,
} from "./projectStore";

describe("projectStore", () => {
  beforeEach(() => {
    useProjectStore.setState({
      tasks: { byId: {}, allIds: [] },
      filters: {
        statuses: [],
        priorities: [],
        assigneeIds: [],
        dueDateRange: { from: null, to: null },
      },
      userPresences: { byUserId: {}, activeUserIds: [] },
      sort: { key: "dueDate", direction: "asc" },
    });
  });

  it("normalizes tasks through setTasks", () => {
    const { tasks } = generateSeedData({ count: 5, seed: 1 });
    useProjectStore.getState().setTasks(tasks);

    const state = useProjectStore.getState();
    expect(state.tasks.allIds).toHaveLength(5);
    expect(Object.keys(state.tasks.byId)).toHaveLength(5);
  });

  it("filters tasks by status selector", () => {
    const { tasks } = generateSeedData({ count: 40, seed: 2 });
    useProjectStore.getState().setTasks(tasks);
    useProjectStore.getState().setFilters({ statuses: ["todo"] });

    const selected = selectTasksByStatus("todo")(useProjectStore.getState());
    expect(selected.every((task) => task.status === "todo")).toBe(true);
  });

  it("sorts by title ascending", () => {
    const { tasks } = generateSeedData({ count: 25, seed: 3 });
    useProjectStore.getState().setTasks(tasks);
    useProjectStore.getState().setSort({ key: "title", direction: "asc" });

    const selected = selectFilteredSortedTasks(useProjectStore.getState());
    const titles = selected.map((task) => task.title);
    const sorted = [...titles].sort((a, b) => a.localeCompare(b));
    expect(titles).toEqual(sorted);
  });

  it("hydrates filters from URL params", () => {
    useProjectStore
      .getState()
      .hydrateFiltersFromUrl("?status=todo,in_progress&priority=high&assignee=u-2&from=2026-03-01");

    const filters = useProjectStore.getState().filters;
    expect(filters.statuses).toEqual(["todo", "in_progress"]);
    expect(filters.priorities).toEqual(["high"]);
    expect(filters.assigneeIds).toEqual(["u-2"]);
    expect(filters.dueDateRange.from).toBe("2026-03-01");
  });

  it("does not push duplicate history entry when URL already matches filters", () => {
    window.history.replaceState(null, "", "/?status=todo");
    useProjectStore.getState().setFilters({ statuses: ["todo"] });

    const pushSpy = vi.spyOn(window.history, "pushState");
    useProjectStore.getState().syncFiltersToUrl("push");

    expect(pushSpy).not.toHaveBeenCalled();
    pushSpy.mockRestore();
  });

  it("pushes new history entry when filters change", () => {
    window.history.replaceState(null, "", "/");
    useProjectStore.getState().setFilters({ statuses: ["in_progress"] });

    const pushSpy = vi.spyOn(window.history, "pushState");
    useProjectStore.getState().syncFiltersToUrl("push");

    expect(pushSpy).toHaveBeenCalledTimes(1);
    pushSpy.mockRestore();
  });
});
