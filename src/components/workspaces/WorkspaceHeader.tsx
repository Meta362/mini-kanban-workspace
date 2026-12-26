"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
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

  function handleWorkspaceSwitch(nextSlug: string) {
    if (!nextSlug) {
      router.push("/workspaces");
      return;
    }
    router.push(`/workspaces/${nextSlug}`);
  }

  return (
    <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/workspaces"
            className="text-sm font-semibold tracking-tight text-zinc-900 hover:text-zinc-700 dark:text-zinc-50 dark:hover:text-zinc-300"
          >
            Kanban Workspace
          </Link>

          <div className="flex items-center gap-2">
            <label htmlFor="workspace-switcher" className="sr-only">
              Switch workspace
            </label>
            <select
              id="workspace-switcher"
              value={activeWorkspace?.slug ?? ""}
              onChange={(event) => handleWorkspaceSwitch(event.target.value)}
              className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
            >
              <option value="">All Workspaces</option>
              {workspaces.map((ws) => (
                <option key={ws.id} value={ws.slug}>
                  {ws.name} ({ws.role})
                </option>
              ))}
            </select>

            {activeWorkspace ? (
              <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium capitalize text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                {activeWorkspace.role}
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-zinc-500 sm:inline dark:text-zinc-400">
            {userEmail}
          </span>
          <form action={logoutAction}>
            <button
              type="submit"
              className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
