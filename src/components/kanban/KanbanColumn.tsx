"use client";

import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState, type FormEvent } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { SortableKanbanCard } from "@/components/kanban/KanbanCard";
import type { BoardColumnData, BoardTaskItem, TaskPriority } from "@/lib/kanban/types";

interface KanbanColumnProps {
  column: BoardColumnData;
  canManageColumns: boolean;
  canEditTasks: boolean;
  isDragDisabled?: boolean;
  assigneeLabels?: ReadonlyMap<string, string>;
  onRenameColumn: (columnId: string, name: string) => Promise<void>;
  onDeleteColumn: (columnId: string) => Promise<void>;
  onCreateTask: (columnId: string, title: string, priority: TaskPriority) => Promise<void>;
  onSelectTask?: (task: BoardTaskItem) => void;
  onDeleteTask: (columnId: string, taskId: string) => Promise<void>;
  isOverlay?: boolean;
}

export function KanbanColumn({
  column,
  canManageColumns,
  canEditTasks,
  isDragDisabled = false,
  assigneeLabels,
  onRenameColumn,
  onDeleteColumn,
  onCreateTask,
  onSelectTask,
  onDeleteTask,
  isOverlay = false,
}: KanbanColumnProps) {
  const { t } = useLocale();
  const [isRenaming, setIsRenaming] = useState(false);
  const [draftName, setDraftName] = useState(column.name);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskPriority, setTaskPriority] = useState<TaskPriority>("medium");

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: column.id,
    data: {
      type: "column",
      column,
    },
    disabled: !canManageColumns || isOverlay || isDragDisabled,
  });

  const style = isOverlay
    ? undefined
    : {
        transform: CSS.Transform.toString(transform),
        transition,
      };

  async function handleRenameSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = draftName.trim();
    if (!trimmed) {
      return;
    }
    setIsRenaming(false);
    if (trimmed !== column.name) {
      await onRenameColumn(column.id, trimmed);
    }
  }

  async function handleCreateTaskSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = taskTitle.trim();
    if (!trimmed) {
      return;
    }
    setTaskTitle("");
    setTaskPriority("medium");
    setIsAddingTask(false);
    await onCreateTask(column.id, trimmed, taskPriority);
  }

  return (
    <div
      ref={isOverlay ? undefined : setNodeRef}
      style={style}
      data-column-id={column.id}
      data-column-name={column.name}
      className={[
        "flex w-80 shrink-0 flex-col rounded-2xl border border-slate-200/90 bg-slate-100/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/80",
        isDragging ? "opacity-40" : "",
        isOverlay ? "shadow-xl ring-2 ring-indigo-500/20 dark:ring-indigo-400/20" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        {isRenaming ? (
          <form
            onSubmit={handleRenameSubmit}
            onPointerDown={(e) => e.stopPropagation()}
            className="flex w-full items-center gap-1.5"
          >
            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              aria-label={t.kanban.columnNameAria}
              autoFocus
              className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
            />
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700 dark:bg-indigo-500"
            >
              {t.common.save}
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftName(column.name);
                setIsRenaming(false);
              }}
              className="rounded-lg border border-slate-300 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {t.common.cancel}
            </button>
          </form>
        ) : (
          <>
            <div className="flex min-w-0 items-center gap-1.5">
              {canManageColumns ? (
                <button
                  type="button"
                  {...attributes}
                  {...listeners}
                  aria-label={`${t.kanban.reorderColumnAria} ${column.name}`}
                  className="cursor-grab rounded px-1 py-0.5 text-xs text-slate-400 hover:bg-slate-200 hover:text-slate-700 active:cursor-grabbing dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  &#8942;&#8942;
                </button>
              ) : (
                <span className="h-2 w-2 shrink-0 rounded-full bg-indigo-500/70" />
              )}
              <h2 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                {column.name}
              </h2>
              <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
                {column.tasks.length}
              </span>
            </div>

            {canManageColumns && !isOverlay ? (
              <div
                className="flex shrink-0 items-center gap-1"
                onPointerDown={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(column.name);
                    setIsRenaming(true);
                  }}
                  className="rounded-md px-1.5 py-0.5 text-xs font-medium text-slate-500 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                >
                  {t.common.rename}
                </button>
                <button
                  type="button"
                  onClick={() => void onDeleteColumn(column.id)}
                  aria-label={`${t.kanban.deleteColumnAria} ${column.name}`}
                  className="rounded-md px-1.5 py-0.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50"
                >
                  {t.common.delete}
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>

      <SortableContext items={column.tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="flex min-h-16 flex-col gap-2.5">
          {column.tasks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 px-3 py-6 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
              {canEditTasks ? t.kanban.dropTasksHere : t.kanban.noTasks}
            </div>
          ) : (
            column.tasks.map((task) => (
              <SortableKanbanCard
                key={task.id}
                task={task}
                canEdit={canEditTasks}
                isDragDisabled={isDragDisabled}
                assigneeLabel={
                  task.assigneeId ? (assigneeLabels?.get(task.assigneeId) ?? null) : null
                }
                onSelect={onSelectTask}
                onDelete={(taskId) => void onDeleteTask(column.id, taskId)}
              />
            ))
          )}
        </div>
      </SortableContext>

      {canEditTasks && !isOverlay ? (
        <div className="mt-3" onPointerDown={(e) => e.stopPropagation()}>
          {isAddingTask ? (
            <form
              onSubmit={handleCreateTaskSubmit}
              className="space-y-2 rounded-xl border border-slate-200 bg-white p-2.5 shadow-2xs dark:border-slate-800 dark:bg-slate-950"
            >
              <input
                type="text"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder={t.kanban.taskTitlePlaceholder}
                aria-label={t.kanban.taskTitleAria}
                autoFocus
                className="block w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50"
              />
              <div className="flex items-center justify-between gap-2">
                <select
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                  aria-label={t.kanban.taskPriorityAria}
                  className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <option value="low">{t.common.priorities.low}</option>
                  <option value="medium">{t.common.priorities.medium}</option>
                  <option value="high">{t.common.priorities.high}</option>
                  <option value="urgent">{t.common.priorities.urgent}</option>
                </select>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingTask(false);
                      setTaskTitle("");
                    }}
                    className="rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                  >
                    {t.common.cancel}
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700 dark:bg-indigo-500"
                  >
                    {t.kanban.addTaskSubmit}
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setIsAddingTask(true)}
              className="w-full rounded-xl border border-transparent px-3 py-1.5 text-left text-xs font-medium text-slate-600 transition hover:bg-white hover:text-indigo-700 hover:shadow-2xs dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-indigo-300"
            >
              {t.kanban.addTaskButton}
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}
