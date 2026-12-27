"use client";

import type { RefObject } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { getMemberDisplayName } from "@/lib/i18n/messages";
import type {
  BoardColumnData,
  BoardFilterState,
  BoardMemberOption,
  TaskPriority,
} from "@/lib/kanban/types";

interface BoardFilterBarProps {
  filters: BoardFilterState;
  columns: readonly BoardColumnData[];
  members: readonly BoardMemberOption[];
  hasActiveFilters: boolean;
  canCreateTask: boolean;
  searchInputRef: RefObject<HTMLInputElement | null>;
  onFiltersChange: (next: BoardFilterState) => void;
  onClearFilters: () => void;
  onOpenQuickCreate: () => void;
}

export function BoardFilterBar({
  filters,
  columns,
  members,
  hasActiveFilters,
  canCreateTask,
  searchInputRef,
  onFiltersChange,
  onClearFilters,
  onOpenQuickCreate,
}: BoardFilterBarProps) {
  const { locale, t } = useLocale();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-1 flex-wrap items-center gap-2">
        <div className="relative w-full min-w-48 sm:w-60">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            ref={searchInputRef}
            type="search"
            value={filters.q}
            onChange={(e) => onFiltersChange({ ...filters, q: e.target.value })}
            placeholder={t.kanban.searchPlaceholder}
            aria-label={t.kanban.searchAria}
            className="w-full rounded-xl border border-slate-300 bg-slate-50/60 py-1.5 pl-8 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
          />
        </div>

        <select
          value={filters.status}
          onChange={(e) => onFiltersChange({ ...filters, status: e.target.value })}
          aria-label={t.kanban.filterByStatusAria}
          className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
        >
          <option value="">{t.kanban.allStatuses}</option>
          {columns.map((col) => (
            <option key={col.id} value={col.id}>
              {col.name}
            </option>
          ))}
        </select>

        <select
          value={filters.priority}
          onChange={(e) =>
            onFiltersChange({ ...filters, priority: e.target.value as TaskPriority | "" })
          }
          aria-label={t.kanban.filterByPriorityAria}
          className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
        >
          <option value="">{t.kanban.allPriorities}</option>
          <option value="low">{t.common.priorities.low}</option>
          <option value="medium">{t.common.priorities.medium}</option>
          <option value="high">{t.common.priorities.high}</option>
          <option value="urgent">{t.common.priorities.urgent}</option>
        </select>

        <select
          value={filters.assignee}
          onChange={(e) => onFiltersChange({ ...filters, assignee: e.target.value })}
          aria-label={t.kanban.filterByAssigneeAria}
          className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
        >
          <option value="">{t.kanban.allAssignees}</option>
          <option value="unassigned">{t.kanban.unassigned}</option>
          {members.map((member) => (
            <option key={member.userId} value={member.userId}>
              {getMemberDisplayName(member.email, member.userId, locale)}
            </option>
          ))}
        </select>

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {t.kanban.clearFilters}
          </button>
        ) : null}
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 text-[11px] text-slate-500 lg:flex dark:text-slate-400">
          <span>
            <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] dark:border-slate-700 dark:bg-slate-800">
              C
            </kbd>{" "}
            {t.kanban.shortcutNew}
          </span>
          <span>
            <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] dark:border-slate-700 dark:bg-slate-800">
              /
            </kbd>{" "}
            {t.kanban.shortcutSearch}
          </span>
          <span>
            <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] dark:border-slate-700 dark:bg-slate-800">
              Esc
            </kbd>{" "}
            {t.kanban.shortcutClose}
          </span>
        </div>

        {canCreateTask ? (
          <button
            type="button"
            onClick={onOpenQuickCreate}
            className="rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            {t.kanban.newTaskButton}
          </button>
        ) : null}
      </div>
    </div>
  );
}
