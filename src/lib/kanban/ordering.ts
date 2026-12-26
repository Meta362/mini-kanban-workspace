import { generateKeyBetween } from "fractional-indexing";
import type { BoardColumnData } from "@/lib/kanban/types";

/**
 * Compares two fractional-indexing position keys using strict ASCII code-unit order.
 * Never use `localeCompare` because fractional-indexing relies on ASCII order (e.g. "Z" < "a").
 */
export function comparePositions(a: string, b: string): number {
  if (a < b) {
    return -1;
  }
  if (a > b) {
    return 1;
  }
  return 0;
}

/**
 * Returns a new array sorted deterministically by `position` (ASCII) and then `id`.
 */
export function sortByPosition<T extends { position: string; id: string }>(
  items: readonly T[]
): T[] {
  return [...items].sort((a, b) => {
    const posCmp = comparePositions(a.position, b.position);
    if (posCmp !== 0) {
      return posCmp;
    }
    return comparePositions(a.id, b.id);
  });
}

/**
 * Generates a fractional-indexing key strictly between `prev` and `next`.
 * Guards against identical bounds (which can occur on concurrent inserts) so drag-and-drop never throws.
 */
export function getPositionBetween(prev: string | null, next: string | null): string {
  if (prev !== null && next !== null && prev === next) {
    const upper = generateKeyBetween(prev, null);
    return generateKeyBetween(prev, upper);
  }
  return generateKeyBetween(prev, next);
}

/**
 * Picks the first neighbor position at or after `startIndex` that is strictly greater than `prevPos`
 * so inserting after duplicate keys stays below any subsequent distinct key.
 */
function resolveNextDistinctPosition(
  items: readonly { position: string }[],
  startIndex: number,
  prevPos: string | null
): string | null {
  if (prevPos === null) {
    return items[startIndex]?.position ?? null;
  }
  for (let i = startIndex; i < items.length; i += 1) {
    if (comparePositions(items[i].position, prevPos) > 0) {
      return items[i].position;
    }
  }
  return items[startIndex]?.position ?? null;
}

/**
 * Generates the next fractional-indexing key after all existing positions.
 */
export function getNextPosition(existingPositions: readonly string[]): string {
  if (existingPositions.length === 0) {
    return generateKeyBetween(null, null);
  }
  const sorted = [...existingPositions].sort(comparePositions);
  const last = sorted[sorted.length - 1] ?? null;
  return generateKeyBetween(last, null);
}

export interface ComputedTaskMove {
  nextColumns: BoardColumnData[];
  movedTask: {
    id: string;
    columnId: string;
    position: string;
  };
}

/**
 * Computes an immutable board state and single-row fractional-index update for moving a task.
 * Returns null if the task/target column is missing or if the move is a no-op.
 */
export function computeTaskMove(
  columns: readonly BoardColumnData[],
  taskId: string,
  targetColumnId: string,
  targetIndex: number
): ComputedTaskMove | null {
  const sourceColIndex = columns.findIndex((col) => col.tasks.some((task) => task.id === taskId));
  const targetColIndex = columns.findIndex((col) => col.id === targetColumnId);

  if (sourceColIndex === -1 || targetColIndex === -1) {
    return null;
  }

  const sourceColumn = columns[sourceColIndex];
  const sourceTaskIndex = sourceColumn.tasks.findIndex((task) => task.id === taskId);
  if (sourceTaskIndex === -1) {
    return null;
  }

  const movingTask = sourceColumn.tasks[sourceTaskIndex];

  if (sourceColIndex === targetColIndex) {
    const remainingTasks = sourceColumn.tasks.filter((task) => task.id !== taskId);
    const clampedIndex = Math.max(0, Math.min(targetIndex, remainingTasks.length));
    if (clampedIndex === sourceTaskIndex) {
      return null;
    }

    const prevPos = remainingTasks[clampedIndex - 1]?.position ?? null;
    const nextPos = resolveNextDistinctPosition(remainingTasks, clampedIndex, prevPos);
    const nextPosition = getPositionBetween(prevPos, nextPos);
    const updatedTask = { ...movingTask, position: nextPosition };

    const nextTasks = [
      ...remainingTasks.slice(0, clampedIndex),
      updatedTask,
      ...remainingTasks.slice(clampedIndex),
    ];

    const nextColumns = columns.map((col, idx) =>
      idx === sourceColIndex ? { ...col, tasks: nextTasks } : col
    );

    return {
      nextColumns,
      movedTask: {
        id: taskId,
        columnId: targetColumnId,
        position: nextPosition,
      },
    };
  }

  const sourceTasks = sourceColumn.tasks.filter((task) => task.id !== taskId);
  const targetColumn = columns[targetColIndex];
  const destTasks = [...targetColumn.tasks];
  const clampedIndex = Math.max(0, Math.min(targetIndex, destTasks.length));

  const prevPos = destTasks[clampedIndex - 1]?.position ?? null;
  const nextPos = resolveNextDistinctPosition(destTasks, clampedIndex, prevPos);
  const nextPosition = getPositionBetween(prevPos, nextPos);
  const updatedTask = {
    ...movingTask,
    columnId: targetColumnId,
    position: nextPosition,
  };

  const nextDestTasks = [
    ...destTasks.slice(0, clampedIndex),
    updatedTask,
    ...destTasks.slice(clampedIndex),
  ];

  const nextColumns = columns.map((col, idx) => {
    if (idx === sourceColIndex) {
      return { ...col, tasks: sourceTasks };
    }
    if (idx === targetColIndex) {
      return { ...col, tasks: nextDestTasks };
    }
    return col;
  });

  return {
    nextColumns,
    movedTask: {
      id: taskId,
      columnId: targetColumnId,
      position: nextPosition,
    },
  };
}

export interface ComputedColumnMove {
  nextColumns: BoardColumnData[];
  movedColumn: {
    id: string;
    position: string;
  };
}

/**
 * Computes an immutable board state and single-row fractional-index update for reordering a column.
 * Returns null if the column is missing or if the move is a no-op.
 */
export function computeColumnMove(
  columns: readonly BoardColumnData[],
  columnId: string,
  targetIndex: number
): ComputedColumnMove | null {
  const sourceIndex = columns.findIndex((col) => col.id === columnId);
  if (sourceIndex === -1) {
    return null;
  }

  const remaining = columns.filter((col) => col.id !== columnId);
  const clampedIndex = Math.max(0, Math.min(targetIndex, remaining.length));

  if (clampedIndex === sourceIndex) {
    return null;
  }

  const prevPos = remaining[clampedIndex - 1]?.position ?? null;
  const nextPos = resolveNextDistinctPosition(remaining, clampedIndex, prevPos);
  const nextPosition = getPositionBetween(prevPos, nextPos);

  const movingColumn = columns[sourceIndex];
  const updatedColumn: BoardColumnData = {
    ...movingColumn,
    position: nextPosition,
  };

  const nextColumns = [
    ...remaining.slice(0, clampedIndex),
    updatedColumn,
    ...remaining.slice(clampedIndex),
  ];

  return {
    nextColumns,
    movedColumn: {
      id: columnId,
      position: nextPosition,
    },
  };
}
