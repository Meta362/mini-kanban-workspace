"use client";

import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  horizontalListSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { BoardFilterBar } from "@/components/kanban/BoardFilterBar";
import { KanbanCardContent } from "@/components/kanban/KanbanCard";
import { KanbanColumn } from "@/components/kanban/KanbanColumn";
import { QuickCreateTaskModal } from "@/components/kanban/QuickCreateTaskModal";
import { TaskDetailDrawer } from "@/components/kanban/TaskDetailDrawer";
import { getMemberDisplayName } from "@/lib/i18n/messages";
import { serverKanbanAdapter, type KanbanBoardAdapter } from "@/lib/kanban/adapter";
import {
  EMPTY_BOARD_FILTERS,
  filterBoardColumns,
  hasActiveBoardFilters,
  parseBoardFilters,
  serializeBoardFilters,
} from "@/lib/kanban/filters";
import { computeColumnMove, computeTaskMove, getNextPosition } from "@/lib/kanban/ordering";
import {
  canEditTasks,
  canManageBoardStructure,
  type WorkspaceRole,
} from "@/lib/kanban/permissions";
import { isEditableTarget, resolveBoardShortcut } from "@/lib/kanban/shortcuts";
import type {
  BoardColumnData,
  BoardFilterState,
  BoardMemberOption,
  BoardTaskItem,
  TaskPriority,
} from "@/lib/kanban/types";

interface KanbanBoardProps {
  workspaceId: string;
  boardId: string;
  role: WorkspaceRole;
  currentUserId: string;
  members: BoardMemberOption[];
  initialColumns: BoardColumnData[];
  adapter?: KanbanBoardAdapter;
}

type ActiveDragState =
  { type: "task"; task: BoardTaskItem } | { type: "column"; column: BoardColumnData } | null;

export function KanbanBoard({
  workspaceId,
  boardId,
  role,
  currentUserId,
  members,
  initialColumns,
  adapter = serverKanbanAdapter,
}: KanbanBoardProps) {
  const { locale, t } = useLocale();
  const canManageColumns = canManageBoardStructure(role);
  const canEdit = canEditTasks(role);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [columns, setColumns] = useState<BoardColumnData[]>(initialColumns);
  const [activeDrag, setActiveDrag] = useState<ActiveDragState>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [isAddingColumn, setIsAddingColumn] = useState(false);
  const [newColumnName, setNewColumnName] = useState("");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isQuickCreateOpen, setIsQuickCreateOpen] = useState(false);
  const dragSnapshotRef = useRef<BoardColumnData[] | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const filters = useMemo(() => parseBoardFilters(searchParams), [searchParams]);
  const hasFilters = useMemo(() => hasActiveBoardFilters(filters), [filters]);
  const visibleColumns = useMemo(() => filterBoardColumns(columns, filters), [columns, filters]);

  const assigneeLabels = useMemo(() => {
    const map = new Map<string, string>();
    for (const member of members) {
      map.set(member.userId, getMemberDisplayName(member.email, member.userId, locale));
    }
    return map;
  }, [members, locale]);

  const selectedTask = useMemo(() => {
    if (!selectedTaskId) {
      return null;
    }
    for (const col of columns) {
      const found = col.tasks.find((task) => task.id === selectedTaskId);
      if (found) {
        return found;
      }
    }
    return null;
  }, [columns, selectedTaskId]);

  function updateFilters(next: BoardFilterState) {
    const serialized = serializeBoardFilters(next).toString();
    router.replace(serialized ? `${pathname}?${serialized}` : pathname, { scroll: false });
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const action = resolveBoardShortcut(event, isEditableTarget(event.target));
      if (!action) {
        return;
      }
      if (action === "focus-search") {
        event.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        return;
      }
      if (action === "create-task") {
        if (canEdit && columns.length > 0 && !selectedTaskId) {
          event.preventDefault();
          setIsQuickCreateOpen(true);
        }
        return;
      }
      if (action === "escape") {
        if (selectedTaskId) {
          setSelectedTaskId(null);
          return;
        }
        if (isQuickCreateOpen) {
          setIsQuickCreateOpen(false);
          return;
        }
        if (isAddingColumn) {
          setIsAddingColumn(false);
          setNewColumnName("");
          return;
        }
        if (document.activeElement === searchInputRef.current) {
          searchInputRef.current?.blur();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [canEdit, columns.length, isAddingColumn, isQuickCreateOpen, selectedTaskId]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function findColumnByTaskOrColumnId(
    boardCols: readonly BoardColumnData[],
    id: string
  ): BoardColumnData | undefined {
    const directColumn = boardCols.find((col) => col.id === id);
    if (directColumn) {
      return directColumn;
    }
    return boardCols.find((col) => col.tasks.some((task) => task.id === id));
  }

  function handleDragStart(event: DragStartEvent) {
    setErrorBanner(null);
    dragSnapshotRef.current = columns;

    const dragType = event.active.data.current?.type;
    if (dragType === "column") {
      const col = columns.find((item) => item.id === String(event.active.id));
      if (col) {
        setActiveDrag({ type: "column", column: col });
      }
      return;
    }

    if (dragType === "task") {
      for (const col of columns) {
        const found = col.tasks.find((task) => task.id === String(event.active.id));
        if (found) {
          setActiveDrag({ type: "task", task: found });
          return;
        }
      }
    }
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) {
      return;
    }
    if (active.data.current?.type !== "task") {
      return;
    }

    const activeTaskId = String(active.id);
    const overId = String(over.id);
    if (activeTaskId === overId) {
      return;
    }

    setColumns((prev) => {
      const sourceColumn = findColumnByTaskOrColumnId(prev, activeTaskId);
      const targetColumn = findColumnByTaskOrColumnId(prev, overId);
      if (!sourceColumn || !targetColumn || sourceColumn.id === targetColumn.id) {
        return prev;
      }

      const overTaskIndex = targetColumn.tasks.findIndex((task) => task.id === overId);
      const targetIndex = overTaskIndex >= 0 ? overTaskIndex : targetColumn.tasks.length;
      const moved = computeTaskMove(prev, activeTaskId, targetColumn.id, targetIndex);
      return moved ? moved.nextColumns : prev;
    });
  }

  function handleDragCancel() {
    if (dragSnapshotRef.current) {
      setColumns(dragSnapshotRef.current);
    }
    dragSnapshotRef.current = null;
    setActiveDrag(null);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    const snapshot = dragSnapshotRef.current;
    dragSnapshotRef.current = null;
    setActiveDrag(null);

    if (!snapshot) {
      return;
    }
    if (!over) {
      setColumns(snapshot);
      return;
    }

    const dragType = active.data.current?.type;
    const activeId = String(active.id);
    const overId = String(over.id);

    if (dragType === "column") {
      const targetIndex = snapshot.findIndex((col) => col.id === overId);
      if (targetIndex === -1) {
        setColumns(snapshot);
        return;
      }

      const computed = computeColumnMove(snapshot, activeId, targetIndex);
      if (!computed) {
        setColumns(snapshot);
        return;
      }

      setColumns(computed.nextColumns);
      try {
        const res = await adapter.reorderColumn({
          workspaceId,
          boardId,
          columnId: computed.movedColumn.id,
          position: computed.movedColumn.position,
        });
        if (!res.ok) {
          setColumns(snapshot);
          setErrorBanner(res.error);
        }
      } catch {
        setColumns(snapshot);
        setErrorBanner(t.kanban.errors.reorderColumnFailed);
      }
      return;
    }

    if (dragType === "task") {
      const currentTargetColumn = findColumnByTaskOrColumnId(columns, activeId);
      const overColumn = findColumnByTaskOrColumnId(columns, overId);
      const targetColumnId = overColumn?.id ?? currentTargetColumn?.id;

      if (!targetColumnId) {
        setColumns(snapshot);
        return;
      }

      const targetColumn = columns.find((col) => col.id === targetColumnId);
      if (!targetColumn) {
        setColumns(snapshot);
        return;
      }

      let targetIndex = targetColumn.tasks.findIndex((task) => task.id === activeId);
      if (targetIndex === -1) {
        const overIndex = targetColumn.tasks.findIndex((task) => task.id === overId);
        targetIndex = overIndex >= 0 ? overIndex : targetColumn.tasks.length;
      }

      const computed = computeTaskMove(snapshot, activeId, targetColumnId, targetIndex);
      if (!computed) {
        setColumns(snapshot);
        return;
      }

      setColumns(computed.nextColumns);
      try {
        const res = await adapter.moveTask({
          workspaceId,
          boardId,
          taskId: computed.movedTask.id,
          targetColumnId: computed.movedTask.columnId,
          position: computed.movedTask.position,
        });
        if (!res.ok) {
          setColumns(snapshot);
          setErrorBanner(res.error);
        }
      } catch {
        setColumns(snapshot);
        setErrorBanner(t.kanban.errors.moveTaskFailed);
      }
    }
  }

  async function handleCreateColumnSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = newColumnName.trim();
    if (!trimmed) {
      return;
    }

    setErrorBanner(null);
    const snapshot = columns;
    const tempId = `temp-col-${crypto.randomUUID()}`;
    const optimisticCol: BoardColumnData = {
      id: tempId,
      boardId,
      name: trimmed,
      position: getNextPosition(columns.map((c) => c.position)),
      tasks: [],
    };

    setNewColumnName("");
    setIsAddingColumn(false);
    setColumns((prev) => [...prev, optimisticCol]);

    try {
      const res = await adapter.createColumn({
        workspaceId,
        boardId,
        name: trimmed,
      });
      if (!res.ok || !res.data) {
        setColumns(snapshot);
        setErrorBanner(res.ok ? t.kanban.errors.createColumnFailed : res.error);
        return;
      }

      const createdColumn = res.data;
      setColumns((prev) => prev.map((col) => (col.id === tempId ? createdColumn : col)));
    } catch {
      setColumns(snapshot);
      setErrorBanner(t.kanban.errors.createColumnFailed);
    }
  }

  async function handleRenameColumn(columnId: string, name: string) {
    setErrorBanner(null);
    const snapshot = columns;
    setColumns((prev) => prev.map((col) => (col.id === columnId ? { ...col, name } : col)));

    try {
      const res = await adapter.renameColumn({
        workspaceId,
        boardId,
        columnId,
        name,
      });
      if (!res.ok) {
        setColumns(snapshot);
        setErrorBanner(res.error);
      }
    } catch {
      setColumns(snapshot);
      setErrorBanner(t.kanban.errors.renameColumnFailed);
    }
  }

  async function handleDeleteColumn(columnId: string) {
    setErrorBanner(null);
    const snapshot = columns;
    setColumns((prev) => prev.filter((col) => col.id !== columnId));

    try {
      const res = await adapter.deleteColumn({
        workspaceId,
        boardId,
        columnId,
      });
      if (!res.ok) {
        setColumns(snapshot);
        setErrorBanner(res.error);
      }
    } catch {
      setColumns(snapshot);
      setErrorBanner(t.kanban.errors.deleteColumnFailed);
    }
  }

  async function handleCreateTask(columnId: string, title: string, priority: TaskPriority) {
    setErrorBanner(null);
    const snapshot = columns;
    const tempId = `temp-task-${crypto.randomUUID()}`;

    setColumns((prev) =>
      prev.map((col) => {
        if (col.id !== columnId) {
          return col;
        }
        const optimisticTask: BoardTaskItem = {
          id: tempId,
          boardId,
          columnId,
          title,
          description: null,
          priority,
          position: getNextPosition(col.tasks.map((t) => t.position)),
          assigneeId: null,
          dueDate: null,
        };
        return {
          ...col,
          tasks: [...col.tasks, optimisticTask],
        };
      })
    );

    try {
      const res = await adapter.createTask({
        workspaceId,
        boardId,
        columnId,
        title,
        priority,
      });
      if (!res.ok || !res.data) {
        setColumns(snapshot);
        setErrorBanner(res.ok ? t.kanban.errors.createTaskFailed : res.error);
        return;
      }

      const createdTask = res.data;
      setColumns((prev) =>
        prev.map((col) =>
          col.id === columnId
            ? {
                ...col,
                tasks: col.tasks.map((task) => (task.id === tempId ? createdTask : task)),
              }
            : col
        )
      );
    } catch {
      setColumns(snapshot);
      setErrorBanner(t.kanban.errors.createTaskFailed);
    }
  }

  async function handleDeleteTask(columnId: string, taskId: string) {
    setErrorBanner(null);
    const snapshot = columns;
    setColumns((prev) =>
      prev.map((col) =>
        col.id === columnId
          ? {
              ...col,
              tasks: col.tasks.filter((task) => task.id !== taskId),
            }
          : col
      )
    );

    try {
      const res = await adapter.deleteTask({
        workspaceId,
        boardId,
        taskId,
      });
      if (!res.ok) {
        setColumns(snapshot);
        setErrorBanner(res.error);
      }
    } catch {
      setColumns(snapshot);
      setErrorBanner(t.kanban.errors.deleteTaskFailed);
    }
  }

  async function handleSaveTask(input: {
    taskId: string;
    columnId: string;
    title: string;
    description: string | null;
    priority: TaskPriority;
    assigneeId: string | null;
    dueDate: string | null;
  }): Promise<string | null> {
    setErrorBanner(null);
    try {
      const res = await adapter.updateTask({
        workspaceId,
        boardId,
        ...input,
      });
      if (!res.ok || !res.data) {
        return res.ok ? t.kanban.errors.updateTaskFailed : res.error;
      }

      const updatedTask = res.data;
      setColumns((prev) =>
        prev.map((col) => {
          const filtered = col.tasks.filter((task) => task.id !== updatedTask.id);
          if (col.id === updatedTask.columnId) {
            const existed = col.tasks.some((task) => task.id === updatedTask.id);
            const nextTasks = existed
              ? col.tasks.map((task) => (task.id === updatedTask.id ? updatedTask : task))
              : [...filtered, updatedTask];
            return { ...col, tasks: nextTasks };
          }
          return { ...col, tasks: filtered };
        })
      );
      return null;
    } catch {
      return t.kanban.errors.updateTaskFailed;
    }
  }

  return (
    <div className="mt-5 space-y-4">
      <BoardFilterBar
        filters={filters}
        columns={columns}
        members={members}
        hasActiveFilters={hasFilters}
        canCreateTask={canEdit && columns.length > 0}
        searchInputRef={searchInputRef}
        onFiltersChange={updateFilters}
        onClearFilters={() => updateFilters(EMPTY_BOARD_FILTERS)}
        onOpenQuickCreate={() => setIsQuickCreateOpen(true)}
      />

      {hasFilters ? (
        <div className="rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs text-sky-800 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-200">
          {t.kanban.filteredNotice}
        </div>
      ) : null}

      {errorBanner ? (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
        >
          <span>{errorBanner}</span>
          <button
            type="button"
            onClick={() => setErrorBanner(null)}
            className="text-xs font-medium underline hover:no-underline"
          >
            {t.common.dismiss}
          </button>
        </div>
      ) : null}

      <DndContext
        id={`kanban-dnd-${boardId}`}
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={(e) => void handleDragEnd(e)}
        onDragCancel={handleDragCancel}
      >
        <div className="kanban-scroll flex items-start gap-4 overflow-x-auto pb-4">
          <SortableContext
            items={visibleColumns.map((c) => c.id)}
            strategy={horizontalListSortingStrategy}
          >
            {visibleColumns.map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                canManageColumns={canManageColumns}
                canEditTasks={canEdit}
                isDragDisabled={hasFilters}
                assigneeLabels={assigneeLabels}
                onRenameColumn={handleRenameColumn}
                onDeleteColumn={handleDeleteColumn}
                onCreateTask={handleCreateTask}
                onSelectTask={(task) => setSelectedTaskId(task.id)}
                onDeleteTask={handleDeleteTask}
              />
            ))}
          </SortableContext>

          {canManageColumns ? (
            <div className="w-80 shrink-0">
              {isAddingColumn ? (
                <form
                  onSubmit={(e) => void handleCreateColumnSubmit(e)}
                  className="space-y-2 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <input
                    type="text"
                    value={newColumnName}
                    onChange={(e) => setNewColumnName(e.target.value)}
                    placeholder={t.kanban.newColumnPlaceholder}
                    aria-label={t.kanban.newColumnAria}
                    autoFocus
                    className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 dark:bg-indigo-500"
                    >
                      {t.kanban.addColumnSubmit}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingColumn(false);
                        setNewColumnName("");
                      }}
                      className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      {t.common.cancel}
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAddingColumn(true)}
                  className="w-full rounded-2xl border border-dashed border-slate-300 bg-white/70 px-4 py-3.5 text-left text-sm font-medium text-slate-600 transition hover:border-indigo-300 hover:bg-white hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400 dark:hover:border-indigo-700 dark:hover:bg-slate-900 dark:hover:text-indigo-300"
                >
                  {t.kanban.addColumnButton}
                </button>
              )}
            </div>
          ) : null}

          {columns.length === 0 && !canManageColumns ? (
            <div className="w-full rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {t.kanban.noColumnsViewer}
              </p>
            </div>
          ) : null}
        </div>

        <DragOverlay>
          {activeDrag?.type === "task" ? (
            <KanbanCardContent task={activeDrag.task} canEdit={canEdit} isOverlay />
          ) : null}
          {activeDrag?.type === "column" ? (
            <KanbanColumn
              column={activeDrag.column}
              canManageColumns={canManageColumns}
              canEditTasks={canEdit}
              onRenameColumn={async () => {}}
              onDeleteColumn={async () => {}}
              onCreateTask={async () => {}}
              onDeleteTask={async () => {}}
              isOverlay
            />
          ) : null}
        </DragOverlay>
      </DndContext>

      {selectedTask ? (
        <TaskDetailDrawer
          key={selectedTask.id}
          workspaceId={workspaceId}
          boardId={boardId}
          role={role}
          currentUserId={currentUserId}
          task={selectedTask}
          columns={columns}
          members={members}
          adapter={adapter}
          onClose={() => setSelectedTaskId(null)}
          onSaveTask={handleSaveTask}
          onDeleteTask={handleDeleteTask}
        />
      ) : null}

      {isQuickCreateOpen ? (
        <QuickCreateTaskModal
          columns={columns}
          onClose={() => setIsQuickCreateOpen(false)}
          onCreateTask={handleCreateTask}
        />
      ) : null}
    </div>
  );
}
