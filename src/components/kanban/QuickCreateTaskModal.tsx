"use client";

import { useState, type FormEvent } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import type { BoardColumnData, TaskPriority } from "@/lib/kanban/types";

interface QuickCreateTaskModalProps {
  columns: readonly BoardColumnData[];
  onClose: () => void;
  onCreateTask: (columnId: string, title: string, priority: TaskPriority) => Promise<void>;
}

export function QuickCreateTaskModal({
  columns,
  onClose,
  onCreateTask,
}: QuickCreateTaskModalProps) {
  const { t } = useLocale();
  const [columnId, setColumnId] = useState(columns[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || !columnId) {
      return;
    }
    onClose();
    await onCreateTask(columnId, trimmed, priority);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.kanban.quickCreateAria}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
            {t.kanban.quickCreateTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.kanban.closeQuickCreateAria}
            className="rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            Esc
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="quick-task-title"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              {t.kanban.titleLabel}
            </label>
            <input
              id="quick-task-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.kanban.titlePlaceholder}
              autoFocus
              required
              className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="quick-task-column"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {t.kanban.statusLabel}
              </label>
              <select
                id="quick-task-column"
                value={columnId}
                onChange={(e) => setColumnId(e.target.value)}
                className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
              >
                {columns.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="quick-task-priority"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {t.kanban.priorityLabel}
              </label>
              <select
                id="quick-task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
              >
                <option value="low">{t.common.priorities.low}</option>
                <option value="medium">{t.common.priorities.medium}</option>
                <option value="high">{t.common.priorities.high}</option>
                <option value="urgent">{t.common.priorities.urgent}</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              {t.kanban.createTaskSubmit}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
