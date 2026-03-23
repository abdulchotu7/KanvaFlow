import { useCallback } from "react";
import type { DragPayload } from "../../hooks/dnd/dndManager";
import { useDroppable } from "../../hooks/useDroppable";
import { STATUS_LABEL } from "../../utils/taskMeta";
import EmptyState from "../shared/EmptyState";
import TaskCard from "./TaskCard";
import type { Task, TaskStatus, User } from "../../types/task";

interface KanbanColumnProps {
  status: TaskStatus;
  tasks: Task[];
  usersById: Record<string, User>;
  onDropTask: (taskId: string, toStatus: TaskStatus) => void;
}

interface DragData {
  taskId: string;
  fromStatus: TaskStatus;
}

const DND_TYPE = "TASK_CARD";

export const KanbanColumn = ({
  status,
  tasks,
  usersById,
  onDropTask,
}: KanbanColumnProps): JSX.Element => {
  const handleDrop = useCallback(
    (payload: { taskId: string; fromStatus: TaskStatus }) => {
      if (payload.fromStatus !== status) {
        onDropTask(payload.taskId, status);
      }
    },
    [onDropTask, status],
  );

  const onDropPayload = useCallback(
    (payload: DragData) => {
      handleDrop(payload);
    },
    [handleDrop],
  );

  const onDrop = useCallback(
    (payload: DragPayload<DragData>) => {
      onDropPayload(payload.data);
    },
    [onDropPayload],
  );

  const { setNodeRef, isOver, isActiveDrag } = useDroppable<DragData>({
    id: `column-${status}`,
    type: DND_TYPE,
    onDrop,
  });

  return (
    <section className="flex min-w-[280px] flex-1 flex-col rounded-xl border border-slate-200 bg-slate-50/80">
      <header className="flex items-center justify-between border-b border-slate-200 px-3 py-2">
        <h3 className="text-sm font-semibold text-slate-800">{STATUS_LABEL[status]}</h3>
        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-700">
          {tasks.length}
        </span>
      </header>

      <div
        ref={setNodeRef}
        className={`h-[65vh] space-y-3 overflow-y-auto p-3 transition ${
          isActiveDrag ? "bg-slate-100" : ""
        } ${isOver ? "bg-emerald-50 ring-2 ring-emerald-200" : ""}`}
      >
        {tasks.length === 0 ? (
          <EmptyState
            title="No tasks in this stage"
            description="Drop a task here to move it into this column."
          />
        ) : (
          tasks.map((task) => <TaskCard key={task.id} task={task} usersById={usersById} />)
        )}
      </div>
    </section>
  );
};

export default KanbanColumn;
