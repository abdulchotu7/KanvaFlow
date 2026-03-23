import { useMemo } from "react";
import { useProjectStore } from "../../store/projectStore";
import type { User } from "../../types/task";
import {
  buildCurrentMonthRange,
  buildTimelineDays,
  getTodayLineX,
  mapTaskToTimelineBar,
} from "../../utils/timeline";
import { PRIORITY_BAR_CLASSNAME } from "../../utils/taskMeta";
import EmptyState from "../shared/EmptyState";

interface TimelineViewProps {
  usersById: Record<string, User>;
}

const PIXELS_PER_DAY = 40;
const ROW_HEIGHT = 44;

export const TimelineView = ({ usersById }: TimelineViewProps): JSX.Element => {
  const tasksState = useProjectStore((state) => state.tasks);
  const filters = useProjectStore((state) => state.filters);
  const sort = useProjectStore((state) => state.sort);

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

  const range = useMemo(() => buildCurrentMonthRange(), []);
  const days = useMemo(() => buildTimelineDays(range), [range]);
  const todayX = useMemo(() => getTodayLineX(range, PIXELS_PER_DAY), [range]);

  const timelineRows = useMemo(
    () => tasks.map((task) => ({ task, bar: mapTaskToTimelineBar(task, range, PIXELS_PER_DAY) })),
    [range, tasks],
  );

  if (tasks.length === 0) {
    return <EmptyState title="Nothing to show in timeline" description="Adjust filters to display tasks." />;
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <div className="min-w-[1200px]">
          <div className="sticky top-0 z-20 grid grid-cols-[280px_1fr] border-b border-slate-200 bg-slate-50">
            <div className="px-3 py-2 text-xs font-semibold text-slate-700">Task</div>
            <div className="relative grid" style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}>
              {days.map((day) => (
                <div key={day.date} className="border-l border-slate-200 px-1 py-2 text-center text-[11px] text-slate-600">
                  {day.day}
                </div>
              ))}
              <div
                className="pointer-events-none absolute bottom-0 top-0 z-10 w-0.5 bg-rose-500"
                style={{ left: todayX }}
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="relative">
            {timelineRows.map(({ task, bar }) => (
              <div key={task.id} className="grid grid-cols-[280px_1fr] border-b border-slate-100">
                <div className="truncate px-3 py-2 text-sm text-slate-700">
                  <p className="truncate font-medium text-slate-800">{task.title}</p>
                  <p className="truncate text-xs text-slate-500">
                    {task.assigneeIds.map((id) => usersById[id]?.name).filter(Boolean).join(", ")}
                  </p>
                </div>

                <div className="relative" style={{ height: ROW_HEIGHT }}>
                  <div
                    className="absolute top-1/2 -translate-y-1/2 rounded-md"
                    style={{
                      left: bar.left,
                      width: bar.isSingleDayMarker ? 8 : bar.width,
                      height: bar.isSingleDayMarker ? 8 : 18,
                    }}
                  >
                    <div
                      className={`h-full w-full ${
                        bar.isSingleDayMarker ? "rounded-full" : "rounded-md"
                      } ${PRIORITY_BAR_CLASSNAME[task.priority]}`}
                    />
                  </div>

                  {bar.isOverdue ? (
                    <div
                      className="pointer-events-none absolute top-1/2 h-5 -translate-y-1/2 rounded-md border border-rose-300"
                      style={{ left: bar.left, width: Math.max(bar.width, 8) }}
                    />
                  ) : null}

                  <div
                    className="pointer-events-none absolute bottom-0 top-0 z-10 w-0.5 bg-rose-500"
                    style={{ left: todayX }}
                    aria-hidden="true"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimelineView;
