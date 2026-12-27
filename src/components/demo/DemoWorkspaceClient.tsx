"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { KanbanBoard } from "@/components/kanban/KanbanBoard";
import { BrandMark } from "@/components/ui/BrandMark";
import { TopUtilityControls } from "@/components/ui/TopUtilityControls";
import { createDemoAdapter } from "@/lib/demo/adapter";
import {
  getDemoClientSnapshot,
  getDemoServerSnapshot,
  resetDemoStore,
  subscribeDemoStore,
} from "@/lib/demo/store";
import { getMemberDisplayName } from "@/lib/i18n/messages";
import type { WorkspaceRole } from "@/lib/kanban/permissions";

const DEMO_ROLES: readonly WorkspaceRole[] = ["owner", "admin", "member", "viewer"];

export function DemoWorkspaceClient() {
  const router = useRouter();
  const pathname = usePathname();
  const { locale, t } = useLocale();

  const snapshot = useSyncExternalStore(
    subscribeDemoStore,
    () => getDemoClientSnapshot(locale),
    () => getDemoServerSnapshot(locale)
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

  const boardStats = useMemo(() => {
    if (!activeBoard) {
      return { total: 0, urgent: 0, completed: 0 };
    }
    const allTasks = activeBoard.columns.flatMap((c) => c.tasks);
    const lastCol = activeBoard.columns[activeBoard.columns.length - 1];
    return {
      total: allTasks.length,
      urgent: allTasks.filter((task) => task.priority === "urgent").length,
      completed: lastCol ? lastCol.tasks.length : 0,
    };
  }, [activeBoard]);

  function handleBoardSwitch(nextBoardId: string) {
    setActiveBoardId(nextBoardId);
    router.replace(pathname, { scroll: false });
  }

  function handleResetDemo() {
    const fresh = resetDemoStore(locale);
    setActiveBoardId(fresh.boards[0]?.id ?? "");
    setActiveRole("owner");
    router.replace(pathname, { scroll: false });
  }

  if (!activeBoard) {
    return null;
  }

  const actingDisplayName = getMemberDisplayName(activeMember.email, activeMember.userId, locale);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#090d16] dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <BrandMark href="/" />

            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-900/70">
              {t.common.demoMode}
            </span>

            <span className="hidden text-xs font-medium text-slate-500 md:inline dark:text-slate-400">
              {snapshot.state.workspace.name}
            </span>

            <label htmlFor="demo-board-switcher" className="sr-only">
              {t.demo.switchBoardAria}
            </label>
            <select
              id="demo-board-switcher"
              aria-label={t.demo.switchBoardAria}
              value={activeBoard.id}
              onChange={(event) => handleBoardSwitch(event.target.value)}
              className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-900 focus:border-indigo-500 focus:outline-none sm:text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {snapshot.state.boards.map((board) => (
                <option key={board.id} value={board.id}>
                  {board.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="demo-role-switcher" className="text-xs font-medium text-slate-500">
              {t.demo.roleLabel}
            </label>
            <select
              id="demo-role-switcher"
              aria-label={t.demo.roleAria}
              value={activeRole}
              onChange={(event) => setActiveRole(event.target.value as WorkspaceRole)}
              className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {DEMO_ROLES.map((role) => (
                <option key={role} value={role}>
                  {t.common.roles[role]}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleResetDemo}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {t.demo.resetDemo}
            </button>

            <TopUtilityControls />

            <Link
              href="/login"
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              {t.common.signIn}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        <div className="rounded-xl border border-indigo-200/70 bg-indigo-50/70 px-4 py-2.5 text-xs leading-relaxed text-indigo-900 dark:border-indigo-900/50 dark:bg-indigo-950/30 dark:text-indigo-200">
          {t.demo.sandboxBanner}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {activeBoard.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-md bg-white px-2.5 py-1 font-medium text-slate-600 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800">
                {t.demo.totalTasks}: {boardStats.total}
              </span>
              <span className="rounded-md bg-rose-50 px-2.5 py-1 font-medium text-rose-700 ring-1 ring-rose-200/70 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-900/60">
                {t.demo.urgentTasks}: {boardStats.urgent}
              </span>
              <span className="rounded-md bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700 ring-1 ring-emerald-200/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-900/60">
                {t.demo.completedTasks}: {boardStats.completed}
              </span>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
              {actingDisplayName.slice(0, 1).toUpperCase()}
            </span>
            <span>
              {t.demo.actingAs} {actingDisplayName} ({t.common.roles[activeRole]})
            </span>
          </div>
        </div>

        <KanbanBoard
          key={`${activeBoard.id}-${snapshot.revision}-${locale}`}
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
