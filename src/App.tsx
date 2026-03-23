import { useEffect, useMemo, useState } from "react";
import { generateSeedData } from "./data/seed";
import { useFiltersUrlSync, usePresenceSimulation } from "./hooks";
import { useProjectStore } from "./store";
import type { User } from "./types/task";
import { KanbanBoard } from "./components/kanban";
import { ListView } from "./components/list";
import { TimelineView } from "./components/timeline";
import { AvatarStack, FilterBar, ViewSwitcher } from "./components/shared";

type ViewMode = "kanban" | "list" | "timeline";

const { users, tasks } = generateSeedData({ count: 600 });

const toUsersById = (items: User[]): Record<string, User> => {
  const byId: Record<string, User> = {};
  for (const user of items) {
    byId[user.id] = user;
  }
  return byId;
};

export const App = (): JSX.Element => {
  const [view, setView] = useState<ViewMode>("kanban");

  const setTasks = useProjectStore((state) => state.setTasks);
  useFiltersUrlSync();

  useEffect(() => {
    setTasks(tasks);
  }, [setTasks]);

  const usersById = useMemo(() => toUsersById(users), []);
  const { activeUsers } = usePresenceSimulation(users);

  return (
    <main className="min-h-screen bg-slate-100 p-4 text-slate-900 md:p-6">
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-4">
        <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold">Project Tracker</h1>
            <p className="text-sm text-slate-600">
              Multi-view board with custom DnD, virtual list, and timeline.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <ViewSwitcher view={view} onChange={setView} />

            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5">
              <AvatarStack users={activeUsers} maxVisible={4} size="md" />
              <span className="text-sm text-slate-700">{activeUsers.length} viewing</span>
            </div>
          </div>
        </header>

        <FilterBar users={users} />

        {view === "kanban" ? <KanbanBoard users={users} /> : null}
        {view === "list" ? <ListView usersById={usersById} /> : null}
        {view === "timeline" ? <TimelineView usersById={usersById} /> : null}
      </div>
    </main>
  );
};

export default App;
