import { useCallback, useMemo } from "react";
import { useProjectStore } from "../../store/projectStore";
import type { Task, TaskStatus, User } from "../../types/task";
import KanbanColumn from "./KanbanColumn";

interface KanbanBoardProps {
  users: User[];
}

const STATUSES: TaskStatus[] = ["todo", "in_progress", "in_review", "done"];

export const KanbanBoard = ({ users }: KanbanBoardProps): JSX.Element => {
  const tasksState = useProjectStore((state) => state.tasks);
  const filters = useProjectStore((state) => state.filters);
  const updateTask = useProjectStore((state) => state.updateTask);

  const onDropTask = useCallback(
    (taskId: string, toStatus: TaskStatus) => {
      updateTask(taskId, { status: toStatus });
    },
    [updateTask],
  );

  const tasksByStatus = useMemo(() => {
    const matches = (task: (typeof tasksState.byId)[string]): boolean => {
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
    };

    const grouped: Record<TaskStatus, Task[]> = {
      todo: [],
      in_progress: [],
      in_review: [],
      done: [],
    };

    for (const id of tasksState.allIds) {
      const task = tasksState.byId[id];
      if (!task || !matches(task)) {
        continue;
      }
      grouped[task.status].push(task);
    }

    return grouped;
  }, [filters, tasksState.allIds, tasksState.byId]);

  const usersById = useMemo(
    () => {
      const byId: Record<string, User> = {};
      for (const user of users) {
        byId[user.id] = user;
      }
      return byId;
    },
    [users],
  );

  return (
    <div className="flex gap-3 overflow-x-auto pb-2">
      {STATUSES.map((status) => (
        <KanbanColumn
          key={status}
          status={status}
          usersById={usersById}
          tasks={tasksByStatus[status]}
          onDropTask={onDropTask}
        />
      ))}
    </div>
  );
};

export default KanbanBoard;
