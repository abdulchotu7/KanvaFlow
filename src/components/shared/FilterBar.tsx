import { useEffect, useMemo, useRef, useState } from "react";
import { useHasActiveFilters, useProjectStore } from "../../store/projectStore";
import type { TaskPriority, TaskStatus, User } from "../../types/task";

interface FilterBarProps {
  users: User[];
}

const STATUS_OPTIONS: Array<{ label: string; value: TaskStatus }> = [
  { label: "To Do", value: "todo" },
  { label: "In Progress", value: "in_progress" },
  { label: "In Review", value: "in_review" },
  { label: "Done", value: "done" },
];

const PRIORITY_OPTIONS: Array<{ label: string; value: TaskPriority }> = [
  { label: "Critical", value: "critical" },
  { label: "High", value: "high" },
  { label: "Medium", value: "medium" },
  { label: "Low", value: "low" },
];

const toggleItem = <T,>(items: T[], value: T): T[] => {
  return items.includes(value) ? items.filter((item) => item !== value) : [...items, value];
};

const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  in_review: "In Review",
  done: "Done",
};

const PRIORITY_LABEL: Record<TaskPriority, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

export const FilterBar = ({ users }: FilterBarProps): JSX.Element => {
  const [openMenu, setOpenMenu] = useState<"status" | "priority" | "assignee" | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const filters = useProjectStore((state) => state.filters);
  const setFilters = useProjectStore((state) => state.setFilters);
  const clearFilters = useProjectStore((state) => state.clearFilters);
  const hasActiveFilters = useHasActiveFilters();

  const assigneeOptions = useMemo(
    () => users.map((user) => ({ label: user.name, value: user.id })),
    [users],
  );

  useEffect(() => {
    const onWindowClick = (event: MouseEvent): void => {
      if (!containerRef.current) {
        return;
      }
      const target = event.target as Node;
      if (!containerRef.current.contains(target)) {
        setOpenMenu(null);
      }
    };

    window.addEventListener("mousedown", onWindowClick);
    return () => {
      window.removeEventListener("mousedown", onWindowClick);
    };
  }, []);

  const statusCount = filters.statuses.length;
  const priorityCount = filters.priorities.length;
  const assigneeCount = filters.assigneeIds.length;

  return (
    <div ref={containerRef} className="rounded-xl border border-slate-200 bg-white p-3">
      <div className="flex flex-wrap items-end gap-2">
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu((current) => (current === "status" ? null : "status"))}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Status {statusCount > 0 ? `(${statusCount})` : ""}
          </button>

          {openMenu === "status" ? (
            <div className="absolute left-0 top-10 z-20 w-56 rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
              {STATUS_OPTIONS.map((option) => (
                <label key={option.value} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={filters.statuses.includes(option.value)}
                    onChange={() => setFilters({ statuses: toggleItem(filters.statuses, option.value) })}
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          ) : null}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu((current) => (current === "priority" ? null : "priority"))}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Priority {priorityCount > 0 ? `(${priorityCount})` : ""}
          </button>

          {openMenu === "priority" ? (
            <div className="absolute left-0 top-10 z-20 w-56 rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
              {PRIORITY_OPTIONS.map((option) => (
                <label key={option.value} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={filters.priorities.includes(option.value)}
                    onChange={() => setFilters({ priorities: toggleItem(filters.priorities, option.value) })}
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          ) : null}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu((current) => (current === "assignee" ? null : "assignee"))}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Assignee {assigneeCount > 0 ? `(${assigneeCount})` : ""}
          </button>

          {openMenu === "assignee" ? (
            <div className="absolute left-0 top-10 z-20 w-64 rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
              {assigneeOptions.map((option) => (
                <label key={option.value} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={filters.assigneeIds.includes(option.value)}
                    onChange={() => setFilters({ assigneeIds: toggleItem(filters.assigneeIds, option.value) })}
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          ) : null}
        </div>

        <label className="text-xs font-medium text-slate-600">
          From
          <input
            type="date"
            value={filters.dueDateRange.from ?? ""}
            onChange={(event) => setFilters({ dueDateRange: { from: event.currentTarget.value || null } })}
            className="ml-2 rounded-md border border-slate-300 px-2 py-1.5 text-sm"
          />
        </label>

        <label className="text-xs font-medium text-slate-600">
          To
          <input
            type="date"
            value={filters.dueDateRange.to ?? ""}
            onChange={(event) => setFilters({ dueDateRange: { to: event.currentTarget.value || null } })}
            className="ml-2 rounded-md border border-slate-300 px-2 py-1.5 text-sm"
          />
        </label>

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={clearFilters}
            className="ml-auto rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Clear all
          </button>
        ) : null}
      </div>

      {hasActiveFilters ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {filters.statuses.map((status) => (
            <button
              key={`status-${status}`}
              type="button"
              onClick={() => setFilters({ statuses: filters.statuses.filter((item) => item !== status) })}
              className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700"
            >
              {STATUS_LABEL[status]} ×
            </button>
          ))}

          {filters.priorities.map((priority) => (
            <button
              key={`priority-${priority}`}
              type="button"
              onClick={() => setFilters({ priorities: filters.priorities.filter((item) => item !== priority) })}
              className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700"
            >
              {PRIORITY_LABEL[priority]} ×
            </button>
          ))}

          {filters.assigneeIds.map((assigneeId) => {
            const assignee = users.find((user) => user.id === assigneeId);
            return (
              <button
                key={`assignee-${assigneeId}`}
                type="button"
                onClick={() =>
                  setFilters({ assigneeIds: filters.assigneeIds.filter((item) => item !== assigneeId) })
                }
                className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700"
              >
                {assignee?.name ?? assigneeId} ×
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};

export default FilterBar;
