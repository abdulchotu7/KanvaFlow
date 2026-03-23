import type { TaskPriority } from "../../types/task";
import { PRIORITY_CLASSNAME, PRIORITY_LABEL } from "../../utils/taskMeta";

interface PriorityBadgeProps {
  priority: TaskPriority;
}

export const PriorityBadge = ({ priority }: PriorityBadgeProps): JSX.Element => {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${PRIORITY_CLASSNAME[priority]}`}
    >
      {PRIORITY_LABEL[priority]}
    </span>
  );
};

export default PriorityBadge;
