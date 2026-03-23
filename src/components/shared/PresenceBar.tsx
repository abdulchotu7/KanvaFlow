import AvatarStack from "./AvatarStack";
import type { User } from "../../types/task";

interface PresenceBarProps {
  activeUsers: User[];
}

export const PresenceBar = ({ activeUsers }: PresenceBarProps): JSX.Element => {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2">
      <AvatarStack users={activeUsers} maxVisible={4} size="md" />
      <p className="text-sm text-slate-700">
        <span className="font-semibold text-slate-900">{activeUsers.length}</span> people are viewing this board
      </p>
    </div>
  );
};

export default PresenceBar;
