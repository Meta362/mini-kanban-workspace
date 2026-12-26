"use client";

import type { RefObject } from "react";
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
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-1 flex-wrap items-center gap-2">
        <input
          ref={searchInputRef}
          type="search"
          value={filters.q}
          onChange={(e) => onFiltersChange({ ...filters, q: e.target.value })}
          placeholder="Search tasks... (press /)"
          aria-label="Search tasks"
          className="w-full min-w-48 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none sm:w-56 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
        />

        <select
          value={filters.status}
          onChange={(e) => onFiltersChange({ ...filters, status: e.target.value })}
          aria-label="Filter by status"
          className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
        >
          <option value="">All statuses</option>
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
          aria-label="Filter by priority"
          className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
        >
          <option value="">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>

        <select
          value={filters.assignee}
          onChange={(e) => onFiltersChange({ ...filters, assignee: e.target.value })}
          aria-label="Filter by assignee"
          className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
        >
          <option value="">All assignees</option>
          <option value="unassigned">Unassigned</option>
          {members.map((member) => (
            <option key={member.userId} value={member.userId}>
              {member.email ?? member.userId.slice(0, 8)}
            </option>
          ))}
        </select>

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Clear filters
          </button>
        ) : null}
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 text-[11px] text-zinc-500 sm:flex dark:text-zinc-400">
          <span>
            <kbd className="rounded border border-zinc-300 bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] dark:border-zinc-700 dark:bg-zinc-800">
              C
            </kbd>{" "}
            new
          </span>
          <span>
            <kbd className="rounded border border-zinc-300 bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] dark:border-zinc-700 dark:bg-zinc-800">
              /
            </kbd>{" "}
            search
          </span>
          <span>
            <kbd className="rounded border border-zinc-300 bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] dark:border-zinc-700 dark:bg-zinc-800">
              Esc
            </kbd>{" "}
            close
          </span>
        </div>

        {canCreateTask ? (
          <button
            type="button"
            onClick={onOpenQuickCreate}
            className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            + New task
          </button>
        ) : null}
      </div>
    </div>
  );
}
