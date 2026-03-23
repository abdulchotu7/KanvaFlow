import { useEffect, useMemo } from "react";
import { useProjectStore } from "../store/projectStore";
import type { User } from "../types/task";

const randomInt = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

const randomItem = <T,>(items: readonly T[]): T | undefined => {
  if (items.length === 0) {
    return undefined;
  }
  const idx = Math.floor(Math.random() * items.length);
  return items[idx];
};

interface UsePresenceSimulationResult {
  activeUsers: User[];
}

export const usePresenceSimulation = (users: User[]): UsePresenceSimulationResult => {
  const setUserPresence = useProjectStore((state) => state.setUserPresence);
  const removeUserPresence = useProjectStore((state) => state.removeUserPresence);
  const taskIds = useProjectStore((state) => state.tasks.allIds);
  const activePresenceIds = useProjectStore((state) => state.userPresences.activeUserIds);

  const simulatedUsers = useMemo(() => {
    const count = Math.min(Math.max(randomInt(2, 4), 2), users.length);
    return users.slice(0, count);
  }, [users]);

  useEffect(() => {
    if (taskIds.length === 0 || simulatedUsers.length === 0) {
      return;
    }

    const tick = (): void => {
      for (const user of simulatedUsers) {
        const nextTaskId = randomItem(taskIds) ?? null;
        setUserPresence({
          userId: user.id,
          taskId: nextTaskId,
          mode: Math.random() > 0.78 ? "editing" : "viewing",
          updatedAt: Date.now(),
        });
      }
    };

    tick();
    const timer = window.setInterval(tick, 1500);

    return () => {
      window.clearInterval(timer);
      for (const user of simulatedUsers) {
        removeUserPresence(user.id);
      }
    };
  }, [removeUserPresence, setUserPresence, simulatedUsers, taskIds]);

  const activeUsers = useMemo(() => {
    const active = new Set(activePresenceIds);
    return users.filter((user) => active.has(user.id));
  }, [activePresenceIds, users]);

  return { activeUsers };
};

export default usePresenceSimulation;
