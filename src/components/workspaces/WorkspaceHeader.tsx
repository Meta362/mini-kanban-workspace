"use client";

import { useRouter } from "next/navigation";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { BrandMark } from "@/components/ui/BrandMark";
import { TopUtilityControls } from "@/components/ui/TopUtilityControls";
import { logoutAction } from "@/lib/auth/actions";
import type { WorkspaceRole } from "@/lib/kanban/permissions";
import type { UserWorkspaceSummary } from "@/lib/workspaces/queries";

interface WorkspaceHeaderProps {
  userEmail: string;
  workspaces: UserWorkspaceSummary[];
  activeWorkspace?: {
    name: string;
    slug: string;
    role: WorkspaceRole;
  };
}

export function WorkspaceHeader({ userEmail, workspaces, activeWorkspace }: WorkspaceHeaderProps) {
  const router = useRouter();
  const { t } = useLocale();

  function handleWorkspaceSwitch(nextSlug: string) {
    if (!nextSlug) {
      router.push("/workspaces");
      return;
    }
    router.push(`/workspaces/${nextSlug}`);
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <BrandMark href="/workspaces" />

          <div className="flex items-center gap-2">
            <label htmlFor="workspace-switcher" className="sr-only">
              {t.workspaces.switchWorkspaceAria}
            </label>
            <select
              id="workspace-switcher"
              value={activeWorkspace?.slug ?? ""}
              onChange={(event) => handleWorkspaceSwitch(event.target.value)}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-900 focus:border-indigo-500 focus:outline-none sm:text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="">{t.workspaces.allWorkspacesOption}</option>
              {workspaces.map((ws) => (
                <option key={ws.id} value={ws.slug}>
                  {ws.name} ({t.common.roles[ws.role]})
                </option>
              ))}
            </select>

            {activeWorkspace ? (
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                {t.common.roles[activeWorkspace.role]}
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <TopUtilityControls />
          <span className="hidden text-xs text-slate-500 md:inline dark:text-slate-400">
            {userEmail}
          </span>
          <form action={logoutAction}>
            <button
              type="submit"
              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {t.common.signOut}
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
