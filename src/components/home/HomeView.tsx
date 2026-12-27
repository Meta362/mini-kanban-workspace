"use client";

import Link from "next/link";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { BrandMark } from "@/components/ui/BrandMark";
import { TopUtilityControls } from "@/components/ui/TopUtilityControls";
import type { TaskPriority } from "@/lib/kanban/types";

const PREVIEW_PRIORITY_BADGE: Record<TaskPriority, string> = {
  low: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  medium: "bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
  high: "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  urgent: "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
};

export function HomeView() {
  const { t } = useLocale();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#090d16] dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/85">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
          <BrandMark href="/" />

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/demo"
              className="hidden rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:inline-flex dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50"
            >
              {t.common.demoMode}
            </Link>
            <Link
              href="/workspaces"
              className="hidden rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:inline-flex dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50"
            >
              {t.common.workspaces}
            </Link>
            <TopUtilityControls />
            <Link
              href="/login"
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              {t.common.signIn}
            </Link>
          </div>
        </div>
      </header>

      <main className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 bg-gradient-to-b from-indigo-50/90 via-slate-50/60 to-transparent dark:from-indigo-950/30 dark:via-slate-950/20"
        />

        <section className="mx-auto max-w-6xl px-5 pb-12 pt-12 sm:px-6 sm:pt-16">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-900/70 dark:bg-indigo-950/50 dark:text-indigo-300">
                <span className="inline-flex h-2 w-2 rounded-full bg-indigo-500" />
                <span>{t.home.heroBadge}</span>
              </div>

              <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[42px] lg:leading-[1.2] dark:text-slate-50">
                {t.home.heroTitle}
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {t.home.heroSubtitle}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/demo"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                >
                  <span>{t.home.primaryCta}</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>

                <Link
                  href="/register"
                  className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 shadow-2xs transition hover:border-slate-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {t.home.secondaryCta}
                </Link>

                <Link
                  href="/workspaces"
                  className="px-2.5 py-2 text-sm font-medium text-slate-600 underline-offset-4 hover:text-indigo-600 hover:underline dark:text-slate-400 dark:hover:text-indigo-300"
                >
                  {t.common.workspaces}
                </Link>
              </div>

              <div className="mt-6 flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                <span>{t.home.readyBadge}</span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {t.home.previewWorkspace}
                    </p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {t.home.previewBoard}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    {t.common.demoMode}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-1">
                  {t.home.previewTasks.map((task, idx) => (
                    <div
                      key={task.title}
                      className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/70"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-slate-600 dark:text-slate-300">
                          {t.home.previewColumns[idx]}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${PREVIEW_PRIORITY_BADGE[task.priority]}`}
                        >
                          {t.common.priorities[task.priority]}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                        {task.title}
                      </p>
                      <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                        @{task.assignee}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {t.home.features.map((feature, idx) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-indigo-200 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-900"
              >
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-xs font-semibold text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300">
                  0{idx + 1}
                </div>
                <h2 className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {feature.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>

          <footer className="mt-12 border-t border-slate-200 pt-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            {t.home.stackNote}
          </footer>
        </section>
      </main>
    </div>
  );
}
