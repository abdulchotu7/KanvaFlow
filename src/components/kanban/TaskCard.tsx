import { createPortal } from "react-dom";
import { useDraggable } from "../../hooks/useDraggable";
import { useProjectStore } from "../../store/projectStore";
import type { Task, TaskStatus, User } from "../../types/task";
import { formatDueDateLabel, isOverdue } from "../../utils/taskMeta";
import AvatarStack from "../shared/AvatarStack";
import PriorityBadge from "../shared/PriorityBadge";

interface TaskCardProps {
  task: Task;
  usersById: Record<string, User>;
}

interface DragData {
  taskId: string;
  fromStatus: TaskStatus;
}

interface PresenceEntry {
  user: User;
  updatedAt: number;
}

const DND_TYPE = "TASK_CARD";

const TaskCardBody = ({ task, assignees }: { task: Task; assignees: User[] }): JSX.Element => {
  const overdue = isOverdue(task.dueDate) && task.status !== "done";

  return (
    <>
      <div className="mb-2 flex items-start justify-between gap-2">
        <p className="line-clamp-2 text-sm font-semibold text-slate-800">{task.title}</p>
        <PriorityBadge priority={task.priority} />
      </div>

      <div className="flex items-center justify-between">
        <AvatarStack users={assignees} maxVisible={2} />
        <span className={`text-xs font-medium ${overdue ? "text-rose-600" : "text-slate-500"}`}>
          {formatDueDateLabel(task.dueDate)}
        </span>
      </div>
    </>
  );
};

export const TaskCard = ({ task, usersById }: TaskCardProps): JSX.Element => {
  const assignees = task.assigneeIds.map((id) => usersById[id]).filter(Boolean);

  const userPresences = useProjectStore((state) => state.userPresences);
  const presenceEntries: PresenceEntry[] = userPresences.activeUserIds
    .map((userId) => userPresences.byUserId[userId])
    .filter((presence) => presence?.taskId === task.id)
    .map((presence) => {
      const user = usersById[presence.userId];
      if (!user) {
        return null;
      }
      return {
        user,
        updatedAt: presence.updatedAt,
      };
    })
    .filter((entry): entry is PresenceEntry => entry !== null);

  const { setNodeRef, isDragging, placeholderStyle, previewStyle, draggableProps, dragHandleStyle } =
    useDraggable<DragData>({
    id: task.id,
    type: DND_TYPE,
    data: {
      taskId: task.id,
      fromStatus: task.status,
    },
  });

  const content = (
    <div className="relative rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition hover:shadow-md">
      <TaskCardBody task={task} assignees={assignees} />
      {presenceEntries.length > 0 ? (
        <div className="mt-2 flex justify-end gap-1 transition-all duration-200">
          {presenceEntries.slice(0, 2).map((entry, index) => (
            <div
              key={`${entry.user.id}-${entry.updatedAt}`}
              className={`presence-move h-6 w-6 ${index > 0 ? "-ml-2" : ""} inline-flex items-center justify-center rounded-full border-2 border-white text-[10px] font-semibold text-white`}
              style={{ backgroundColor: entry.user.color }}
              title={`${entry.user.name} is active`}
            >
              {entry.user.name
                .split(" ")
                .slice(0, 2)
                .map((part) => part[0]?.toUpperCase() ?? "")
                .join("")}
            </div>
          ))}
          {presenceEntries.length > 2 ? (
            <div className="presence-move -ml-2 inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-slate-700 text-[10px] font-semibold text-white">
              +{presenceEntries.length - 2}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );

  return (
    <>
      <div
        ref={setNodeRef}
        {...draggableProps}
        style={
          isDragging
            ? { ...(placeholderStyle ?? {}), ...dragHandleStyle }
            : dragHandleStyle
        }
        className={isDragging ? "rounded-lg border border-dashed border-slate-300 bg-slate-100" : ""}
      >
        <div style={{ visibility: isDragging ? "hidden" : "visible" }}>{content}</div>
      </div>

      {previewStyle ? createPortal(<div style={previewStyle}>{content}</div>, document.body) : null}
    </>
  );
};

export default TaskCard;
