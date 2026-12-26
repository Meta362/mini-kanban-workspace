"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import { KanbanBoard } from "@/components/kanban/KanbanBoard";
import { createDemoAdapter } from "@/lib/demo/adapter";
import {
  getDemoClientSnapshot,
  getDemoServerSnapshot,
  resetDemoStore,
  subscribeDemoStore,
} from "@/lib/demo/store";
import type { WorkspaceRole } from "@/lib/kanban/permissions";

const DEMO_ROLES: readonly WorkspaceRole[] = ["owner", "admin", "member", "viewer"];

export function DemoWorkspaceClient() {
  const router = useRouter();
  const pathname = usePathname();
  const snapshot = useSyncExternalStore(
    subscribeDemoStore,
    getDemoClientSnapshot,
    getDemoServerSnapshot
  );

  const [activeBoardId, setActiveBoardId] = useState<string>(
    () => snapshot.state.boards[0]?.id ?? ""
  );
  const [activeRole, setActiveRole] = useState<WorkspaceRole>("owner");

  const activeBoard =
    snapshot.state.boards.find((b) => b.id === activeBoardId) ?? snapshot.state.boards[0];

  const activeMember =
    snapshot.state.members.find((m) => m.role === activeRole) ?? snapshot.state.members[0];

  const adapter = useMemo(
    () =>
      createDemoAdapter({
        getActor: () => ({
          userId: activeMember.userId,
          email: activeMember.email,
          role: activeRole,
        }),
      }),
    [activeMember.userId, activeMember.email, activeRole]
  );

  function handleBoardSwitch(nextBoardId: string) {
    setActiveBoardId(nextBoardId);
    router.replace(pathname, { scroll: false });
  }

  function handleResetDemo() {
    const fresh = resetDemoStore();
    setActiveBoardId(fresh.boards[0]?.id ?? "");
    setActiveRole("owner");
    router.replace(pathname, { scroll: false });
  }

  if (!activeBoard) {
    return null;
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="text-sm font-semibold tracking-tight text-zinc-900 hover:text-zinc-700 dark:text-zinc-50 dark:hover:text-zinc-300"
            >
              Kanban Workspace
            </Link>

            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              Demo Mode
            </span>

            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {snapshot.state.workspace.name}
            </span>

            <label htmlFor="demo-board-switcher" className="sr-only">
              Switch demo board
            </label>
            <select
              id="demo-board-switcher"
              aria-label="Switch demo board"
              value={activeBoard.id}
              onChange={(event) => handleBoardSwitch(event.target.value)}
              className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            >
              {snapshot.state.boards.map((board) => (
                <option key={board.id} value={board.id}>
                  {board.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label htmlFor="demo-role-switcher" className="text-xs font-medium text-zinc-500">
              Role:
            </label>
            <select
              id="demo-role-switcher"
              aria-label="Demo role"
              value={activeRole}
              onChange={(event) => setActiveRole(event.target.value as WorkspaceRole)}
              className="rounded-lg border border-zinc-300 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium capitalize text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            >
              {DEMO_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleResetDemo}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Reset demo
            </button>

            <Link
              href="/login"
              className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Sign in
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-6">
        <div className="rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs text-zinc-600 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          Interactive sandbox — changes save locally in your browser. Switch roles to test RBAC
          permissions.
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold tracking-tight">{activeBoard.title}</h1>
          <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium capitalize text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            Acting as: {activeMember.email} ({activeRole})
          </span>
        </div>

        <KanbanBoard
          key={`${activeBoard.id}-${snapshot.revision}`}
          workspaceId={snapshot.state.workspace.id}
          boardId={activeBoard.id}
          role={activeRole}
          currentUserId={activeMember.userId}
          members={snapshot.state.members}
          initialColumns={activeBoard.columns}
          adapter={adapter}
        />
      </main>
    </div>
  );
}
