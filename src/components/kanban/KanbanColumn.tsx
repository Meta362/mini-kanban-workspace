"use client";

import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState, type FormEvent } from "react";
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
        "flex w-72 shrink-0 flex-col rounded-xl border border-zinc-200 bg-zinc-100/80 p-3 dark:border-zinc-800 dark:bg-zinc-900/90",
        isDragging ? "opacity-40" : "",
        isOverlay ? "shadow-xl ring-2 ring-zinc-900/10 dark:ring-zinc-100/20" : "",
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
              aria-label="Column name"
              autoFocus
              className="min-w-0 flex-1 rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs font-medium text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
            />
            <button
              type="submit"
              className="rounded-md bg-zinc-900 px-2 py-1 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftName(column.name);
                setIsRenaming(false);
              }}
              className="rounded-md border border-zinc-300 px-2 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-200 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Cancel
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
                  aria-label={`Reorder column ${column.name}`}
                  className="cursor-grab rounded px-1 py-0.5 text-xs text-zinc-400 hover:bg-zinc-200 hover:text-zinc-700 active:cursor-grabbing dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                >
                  &#8942;&#8942;
                </button>
              ) : null}
              <h2 className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {column.name}
              </h2>
              <span className="shrink-0 rounded-full bg-zinc-200 px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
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
                  className="rounded px-1.5 py-0.5 text-xs font-medium text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                >
                  Rename
                </button>
                <button
                  type="button"
                  onClick={() => void onDeleteColumn(column.id)}
                  aria-label={`Delete column ${column.name}`}
                  className="rounded px-1.5 py-0.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
                >
                  Delete
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>

      <SortableContext items={column.tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="flex min-h-16 flex-col gap-2">
          {column.tasks.length === 0 ? (
            <div className="rounded-lg border border-dashed border-zinc-300 px-3 py-6 text-center text-xs text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
              {canEditTasks ? "Drop tasks here" : "No tasks"}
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
              className="space-y-2 rounded-lg border border-zinc-200 bg-white p-2.5 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <input
                type="text"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="Task title..."
                aria-label="Task title"
                autoFocus
                className="block w-full rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
              />
              <div className="flex items-center justify-between gap-2">
                <select
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                  aria-label="Task priority"
                  className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs text-zinc-700 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingTask(false);
                      setTaskTitle("");
                    }}
                    className="rounded-md px-2 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-md bg-zinc-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900"
                  >
                    Add
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setIsAddingTask(true)}
              className="w-full rounded-lg border border-transparent px-2.5 py-1.5 text-left text-xs font-medium text-zinc-600 transition hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              + Add task
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}
