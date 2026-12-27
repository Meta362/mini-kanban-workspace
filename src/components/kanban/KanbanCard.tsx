"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { formatLocalizedDate } from "@/lib/i18n/messages";
import type { BoardTaskItem, TaskPriority } from "@/lib/kanban/types";

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  low: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  medium: "bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
  high: "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  urgent: "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
};

const PRIORITY_DOTS: Record<TaskPriority, string> = {
  low: "bg-slate-400",
  medium: "bg-sky-500",
  high: "bg-amber-500",
  urgent: "bg-rose-500",
};

interface KanbanCardContentProps {
  task: BoardTaskItem;
  canEdit: boolean;
  assigneeLabel?: string | null;
  onSelect?: (task: BoardTaskItem) => void;
  onDelete?: (taskId: string) => void;
  isOverlay?: boolean;
  isDragging?: boolean;
  isDragDisabled?: boolean;
}

export function KanbanCardContent({
  task,
  canEdit,
  assigneeLabel,
  onSelect,
  onDelete,
  isOverlay = false,
  isDragging = false,
  isDragDisabled = false,
}: KanbanCardContentProps) {
  const { locale, t } = useLocale();
  const dueLabel = task.dueDate ? formatLocalizedDate(task.dueDate, locale) : null;

  return (
    <div
      onClick={() => {
        if (!isOverlay && onSelect) {
          onSelect(task);
        }
      }}
      className={[
        "group rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-2xs transition dark:border-slate-800 dark:bg-slate-950",
        onSelect && !isOverlay
          ? "hover:border-indigo-300/80 hover:shadow-md dark:hover:border-indigo-700/70"
          : "",
        isOverlay ? "rotate-1 shadow-xl ring-2 ring-indigo-500/30 dark:ring-indigo-400/30" : "",
        isDragging ? "opacity-40" : "",
        canEdit && !isDragDisabled ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium leading-relaxed text-slate-900 dark:text-slate-100">
          {task.title}
        </p>
        {canEdit && onDelete && !isOverlay ? (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task.id);
            }}
            aria-label={`${t.kanban.deleteTaskAria} ${task.title}`}
            className="shrink-0 rounded-md px-1.5 py-0.5 text-xs font-medium text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
          >
            &times;
          </button>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${PRIORITY_STYLES[task.priority]}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${PRIORITY_DOTS[task.priority]}`} />
            <span>{t.common.priorities[task.priority]}</span>
          </span>
          {task.description ? (
            <span
              title={t.kanban.descriptionLabel}
              className="text-slate-400 dark:text-slate-500"
              aria-hidden="true"
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 6h16" />
                <path d="M4 12h16" />
                <path d="M4 18h10" />
              </svg>
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          {dueLabel ? (
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800">
              {dueLabel}
            </span>
          ) : null}
          {assigneeLabel ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-1.5 py-0.5 font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
              <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-indigo-200/80 text-[9px] font-bold text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200">
                {assigneeLabel.slice(0, 1).toUpperCase()}
              </span>
              <span className="max-w-20 truncate">{assigneeLabel}</span>
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

interface SortableKanbanCardProps {
  task: BoardTaskItem;
  canEdit: boolean;
  isDragDisabled?: boolean;
  assigneeLabel?: string | null;
  onSelect?: (task: BoardTaskItem) => void;
  onDelete: (taskId: string) => void;
}

export function SortableKanbanCard({
  task,
  canEdit,
  isDragDisabled = false,
  assigneeLabel,
  onSelect,
  onDelete,
}: SortableKanbanCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: {
      type: "task",
      task,
      columnId: task.columnId,
    },
    disabled: !canEdit || isDragDisabled,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isInteractiveDrag = canEdit && !isDragDisabled;

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-task-id={task.id}
      {...(isInteractiveDrag ? attributes : {})}
      {...(isInteractiveDrag ? listeners : {})}
    >
      <KanbanCardContent
        task={task}
        canEdit={canEdit}
        assigneeLabel={assigneeLabel}
        onSelect={onSelect}
        onDelete={onDelete}
        isDragging={isDragging}
        isDragDisabled={isDragDisabled}
      />
    </div>
  );
}
