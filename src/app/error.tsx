"use client";

import Link from "next/link";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { TopUtilityControls } from "@/components/ui/TopUtilityControls";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  const { t } = useLocale();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 py-16 text-slate-900 dark:bg-[#090d16] dark:text-slate-100">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            {t.recovery.errorTag}
          </p>
          <TopUtilityControls />
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight">{t.recovery.errorTitle}</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {t.recovery.errorBody}
        </p>
        {error.digest ? (
          <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
            {t.recovery.referenceLabel} {error.digest}
          </p>
        ) : null}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            {t.recovery.tryAgain}
          </button>
          <Link
            href="/demo"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {t.common.tryDemo}
          </Link>
          <Link
            href="/"
            className="px-2 py-2 text-sm font-medium text-slate-600 underline-offset-4 hover:text-indigo-600 hover:underline dark:text-slate-400 dark:hover:text-indigo-300"
          >
            {t.common.backHome}
          </Link>
        </div>
      </div>
    </main>
  );
}
