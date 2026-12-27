"use client";

import Link from "next/link";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { BrandMark } from "@/components/ui/BrandMark";
import { TopUtilityControls } from "@/components/ui/TopUtilityControls";

interface AuthShellProps {
  mode: "login" | "register";
  children: React.ReactNode;
}

export function AuthShell({ mode, children }: AuthShellProps) {
  const { t } = useLocale();
  const title = mode === "login" ? t.auth.signInTitle : t.auth.createAccountTitle;
  const subtitle = mode === "login" ? t.auth.signInSubtitle : t.auth.createAccountSubtitle;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#090d16] dark:text-slate-100">
      <header className="border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/85">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
          <BrandMark href="/" />
          <div className="flex items-center gap-3">
            <Link
              href="/demo"
              className="text-xs font-medium text-slate-600 underline-offset-4 hover:text-indigo-600 hover:underline dark:text-slate-300 dark:hover:text-indigo-300"
            >
              {t.common.tryDemo}
            </Link>
            <TopUtilityControls />
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-5 py-12">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {title}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {subtitle}
          </p>
          {children}
        </div>
      </main>
    </div>
  );
}
