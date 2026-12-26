"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { BoardTaskItem, TaskPriority } from "@/lib/kanban/types";

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  low: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  medium: "bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
  high: "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  urgent: "bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300",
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
  const dueLabel = task.dueDate ? task.dueDate.slice(0, 10) : null;

  return (
    <div
      onClick={() => {
        if (!isOverlay && onSelect) {
          onSelect(task);
        }
      }}
      className={[
        "rounded-lg border border-zinc-200 bg-white p-3 shadow-sm transition dark:border-zinc-800 dark:bg-zinc-950",
        onSelect && !isOverlay ? "hover:border-zinc-300 dark:hover:border-zinc-700" : "",
        isOverlay ? "rotate-1 shadow-lg ring-2 ring-zinc-900/10 dark:ring-zinc-100/20" : "",
        isDragging ? "opacity-40" : "",
        canEdit && !isDragDisabled ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium leading-snug text-zinc-900 dark:text-zinc-100">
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
            aria-label={`Delete task ${task.title}`}
            className="shrink-0 rounded px-1.5 py-0.5 text-xs font-medium text-zinc-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400"
          >
            &times;
          </button>
        ) : null}
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5">
        <span
          className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${PRIORITY_STYLES[task.priority]}`}
        >
          {task.priority}
        </span>

        <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
          {dueLabel ? (
            <span className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-800">{dueLabel}</span>
          ) : null}
          {assigneeLabel ? (
            <span className="max-w-24 truncate rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-800">
              {assigneeLabel}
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
