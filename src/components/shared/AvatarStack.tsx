import type { User } from "../../types/task";

interface AvatarStackProps {
  users: User[];
  maxVisible?: number;
  size?: "sm" | "md";
}

const initials = (name: string): string => {
  const parts = name.split(" ").filter(Boolean);
  return parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
};

export const AvatarStack = ({ users, maxVisible = 2, size = "sm" }: AvatarStackProps): JSX.Element => {
  const visible = users.slice(0, maxVisible);
  const overflow = Math.max(users.length - maxVisible, 0);
  const avatarSize = size === "sm" ? "h-6 w-6 text-[10px]" : "h-8 w-8 text-xs";

  return (
    <div className="flex items-center">
      {visible.map((user, index) => (
        <div
          key={user.id}
          className={`${avatarSize} ${index > 0 ? "-ml-2" : ""} inline-flex items-center justify-center rounded-full border-2 border-white font-semibold text-white transition-all duration-200`}
          style={{ backgroundColor: user.color }}
          title={user.name}
        >
          {initials(user.name)}
        </div>
      ))}

      {overflow > 0 ? (
        <div
          className={`${avatarSize} -ml-2 inline-flex items-center justify-center rounded-full border-2 border-white bg-slate-700 font-semibold text-white`}
          title={`${overflow} more`}
        >
          +{overflow}
        </div>
      ) : null}
    </div>
  );
};

export default AvatarStack;
