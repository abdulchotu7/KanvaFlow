import { useMemo } from "react";
import VirtualList from "../shared/VirtualList";
import PriorityBadge from "../shared/PriorityBadge";
import EmptyState from "../shared/EmptyState";
import { useHasActiveFilters, useProjectStore } from "../../store/projectStore";
import type { SortKey, TaskStatus, User } from "../../types/task";
import { formatDueDateLabel, STATUS_LABEL } from "../../utils/taskMeta";

interface ListViewProps {
  usersById: Record<string, User>;
}

const ROW_HEIGHT = 56;
const VIEWPORT_HEIGHT = 560;

const STATUS_OPTIONS: TaskStatus[] = ["todo", "in_progress", "in_review", "done"];

const SORT_LABEL: Record<SortKey, string> = {
  title: "Title",
  priority: "Priority",
  dueDate: "Due Date",
};

export const ListView = ({ usersById }: ListViewProps): JSX.Element => {
  const tasksState = useProjectStore((state) => state.tasks);
  const filters = useProjectStore((state) => state.filters);
  const hasActiveFilters = useHasActiveFilters();

  const sort = useProjectStore((state) => state.sort);
  const setSort = useProjectStore((state) => state.setSort);
  const clearFilters = useProjectStore((state) => state.clearFilters);
  const updateTask = useProjectStore((state) => state.updateTask);

  const toggleSort = (key: SortKey): void => {
    if (sort.key !== key) {
      setSort({ key, direction: "asc" });
      return;
    }
    setSort({ key, direction: sort.direction === "asc" ? "desc" : "asc" });
  };

  const headers = useMemo(() => ["title", "priority", "dueDate"] as SortKey[], []);

  const tasks = useMemo(() => {
    const priorityWeight = { critical: 4, high: 3, medium: 2, low: 1 } as const;

    const filtered = tasksState.allIds
      .map((id) => tasksState.byId[id])
      .filter((task) => {
        if (!task) {
          return false;
        }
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
        if (filters.dueDateRange.from && task.dueDate < filters.dueDateRange.from) {
          return false;
        }
        if (filters.dueDateRange.to && task.dueDate > filters.dueDateRange.to) {
          return false;
        }
        return true;
      });

    filtered.sort((a, b) => {
      if (sort.key === "title") {
        const value = a.title.localeCompare(b.title);
        return sort.direction === "asc" ? value : value * -1;
      }
      if (sort.key === "priority") {
        const value = priorityWeight[b.priority] - priorityWeight[a.priority];
        return sort.direction === "asc" ? value : value * -1;
      }
      const value = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      return sort.direction === "asc" ? value : value * -1;
    });

    return filtered;
  }, [filters, sort.direction, sort.key, tasksState.allIds, tasksState.byId]);

  if (tasks.length === 0) {
    return (
      <EmptyState
        title="No tasks match your current filters"
        description="Try broadening your filters to see matching tasks."
        ctaLabel={hasActiveFilters ? "Clear filters" : undefined}
        onCtaClick={hasActiveFilters ? clearFilters : undefined}
      />
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white">
      <div className="grid grid-cols-[2fr_1fr_1fr_1fr] border-b border-slate-200 bg-slate-50 px-3 py-2">
        {headers.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => toggleSort(key)}
            className="text-left text-xs font-semibold text-slate-700"
          >
            {SORT_LABEL[key]} {sort.key === key ? (sort.direction === "asc" ? "↑" : "↓") : ""}
          </button>
        ))}
        <p className="text-xs font-semibold text-slate-700">Status</p>
      </div>

      <VirtualList
        items={tasks}
        rowHeight={ROW_HEIGHT}
        height={VIEWPORT_HEIGHT}
        getKey={(task) => task.id}
        className="w-full"
        renderRow={(task) => {
          const assigneeName = task.assigneeIds.map((id) => usersById[id]?.name).filter(Boolean).join(", ");
          return (
            <div className="grid h-full grid-cols-[2fr_1fr_1fr_1fr] items-center border-b border-slate-100 px-3 text-sm">
              <div>
                <p className="font-medium text-slate-800">{task.title}</p>
                <p className="text-xs text-slate-500">{assigneeName}</p>
              </div>
              <PriorityBadge priority={task.priority} />
              <span className="text-slate-600">{formatDueDateLabel(task.dueDate)}</span>
              <select
                value={task.status}
                onChange={(event) => updateTask(task.id, { status: event.currentTarget.value as TaskStatus })}
                className="w-36 rounded-md border border-slate-300 px-2 py-1 text-xs"
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_LABEL[status]}
                  </option>
                ))}
              </select>
            </div>
          );
        }}
      />
    </div>
  );
};

export default ListView;
