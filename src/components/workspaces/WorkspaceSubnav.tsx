"use client";

import Link from "next/link";
import { useLocale } from "@/components/i18n/LocaleProvider";

interface WorkspaceSubnavProps {
  slug: string;
  activeTab: "boards" | "members";
}

export function WorkspaceSubnav({ slug, activeTab }: WorkspaceSubnavProps) {
  const { t } = useLocale();
  const baseClass = "border-b-2 pb-3 text-sm font-medium transition";
  const activeClass =
    "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400";
  const inactiveClass =
    "border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100";

  return (
    <nav
      aria-label={t.workspaces.navAria}
      className="mt-6 flex gap-6 border-b border-slate-200 dark:border-slate-800"
    >
      <Link
        href={`/workspaces/${slug}`}
        className={`${baseClass} ${activeTab === "boards" ? activeClass : inactiveClass}`}
      >
        {t.workspaces.tabBoards}
      </Link>
      <Link
        href={`/workspaces/${slug}/members`}
        className={`${baseClass} ${activeTab === "members" ? activeClass : inactiveClass}`}
      >
        {t.workspaces.tabMembers}
      </Link>
    </nav>
  );
}
