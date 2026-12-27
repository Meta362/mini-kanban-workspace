"use client";

import Link from "next/link";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { CreateWorkspaceForm } from "@/components/workspaces/CreateWorkspaceForm";
import type { UserWorkspaceSummary } from "@/lib/workspaces/queries";

interface WorkspacesIndexViewProps {
  dbConfigured: boolean;
  workspaces: UserWorkspaceSummary[];
}

export function WorkspacesIndexView({ dbConfigured, workspaces }: WorkspacesIndexViewProps) {
  const { t } = useLocale();

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-5 py-10 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t.workspaces.pageTitle}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {t.workspaces.pageSubtitle}
        </p>
      </div>

      {!dbConfigured ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
          <p className="font-semibold">{t.workspaces.dbNotConfiguredTitle}</p>
          <p className="mt-1 text-xs leading-relaxed">{t.workspaces.dbNotConfiguredBody}</p>
        </div>
      ) : (
        <>
          {workspaces.length === 0 ? (
            <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-medium">{t.workspaces.emptyWorkspacesTitle}</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {t.workspaces.emptyWorkspacesBody}
              </p>
            </section>
          ) : (
            <section
              aria-label={t.workspaces.pageTitle}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              {workspaces.map((ws) => (
                <Link
                  key={ws.id}
                  href={`/workspaces/${ws.slug}`}
                  className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-base font-semibold text-slate-900 group-hover:text-indigo-600 group-hover:underline dark:text-slate-100 dark:group-hover:text-indigo-400">
                      {ws.name}
                    </h2>
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                      {t.common.roles[ws.role]}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">/{ws.slug}</p>
                  <p className="mt-4 text-xs font-medium text-slate-600 dark:text-slate-300">
                    {ws.boardCount}{" "}
                    {ws.boardCount === 1 ? t.workspaces.boardSingular : t.workspaces.boardPlural}
                  </p>
                </Link>
              ))}
            </section>
          )}

          <CreateWorkspaceForm />
        </>
      )}
    </main>
  );
}
