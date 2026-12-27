"use client";

import Link from "next/link";
import { useLocale } from "@/components/i18n/LocaleProvider";

interface BrandMarkProps {
  href?: string;
}

export function BrandMark({ href = "/" }: BrandMarkProps) {
  const { t } = useLocale();

  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-slate-900 transition hover:text-indigo-600 dark:text-slate-50 dark:hover:text-indigo-400"
    >
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs dark:bg-indigo-500">
        <svg
          width="15"
          height="15"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <rect x="2" y="2.5" width="3.5" height="11" rx="1" fill="currentColor" />
          <rect
            x="6.25"
            y="2.5"
            width="3.5"
            height="7.5"
            rx="1"
            fill="currentColor"
            opacity="0.85"
          />
          <rect
            x="10.5"
            y="2.5"
            width="3.5"
            height="9.5"
            rx="1"
            fill="currentColor"
            opacity="0.7"
          />
        </svg>
      </span>
      <span>{t.common.brandName}</span>
    </Link>
  );
}
