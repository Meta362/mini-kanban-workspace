import { and, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { columns, comments, tasks, type Column, type Comment, type Task } from "@/db/schema";
import { sortByPosition } from "@/lib/kanban/ordering";
import type { BoardColumnData, BoardTaskItem, TaskCommentItem } from "@/lib/kanban/types";

function serializeTask(task: Task): BoardTaskItem {
  return {
    id: task.id,
    boardId: task.boardId,
    columnId: task.columnId,
    title: task.title,
    description: task.description,
    priority: task.priority,
    position: task.position,
    assigneeId: task.assigneeId,
    dueDate: task.dueDate ? task.dueDate.toISOString() : null,
  };
}

/**
 * Loads all columns and tasks for a board, sorted deterministically by fractional-indexing position.
 */
export async function getBoardColumnsWithTasks(boardId: string): Promise<BoardColumnData[]> {
  const db = getDb();

  const [boardColumns, boardTasks] = await Promise.all([
    db.select().from(columns).where(eq(columns.boardId, boardId)),
    db.select().from(tasks).where(eq(tasks.boardId, boardId)),
  ]);

  const tasksByColumn = new Map<string, BoardTaskItem[]>();
  for (const task of boardTasks) {
    const list = tasksByColumn.get(task.columnId) ?? [];
    list.push(serializeTask(task));
    tasksByColumn.set(task.columnId, list);
  }

  return sortByPosition(boardColumns).map((col) => ({
    id: col.id,
    boardId: col.boardId,
    name: col.name,
    position: col.position,
    tasks: sortByPosition(tasksByColumn.get(col.id) ?? []),
  }));
}

/**
 * Loads a column strictly scoped to `boardId`.
 */
export async function getColumnInBoard(boardId: string, columnId: string): Promise<Column | null> {
  const db = getDb();
  const [row] = await db
    .select()
    .from(columns)
    .where(and(eq(columns.id, columnId), eq(columns.boardId, boardId)))
    .limit(1);

  return row ?? null;
}

/**
 * Loads a task strictly scoped to `boardId`.
 */
export async function getTaskInBoard(boardId: string, taskId: string): Promise<Task | null> {
  const db = getDb();
  const [row] = await db
    .select()
    .from(tasks)
    .where(and(eq(tasks.id, taskId), eq(tasks.boardId, boardId)))
    .limit(1);

  return row ?? null;
}

/**
 * Lists all column fractional-index positions in a board.
 */
export async function listColumnPositions(boardId: string): Promise<string[]> {
  const db = getDb();
  const rows = await db
    .select({ position: columns.position })
    .from(columns)
    .where(eq(columns.boardId, boardId));

  return rows.map((row) => row.position);
}

/**
 * Lists all task fractional-index positions in a specific column.
 */
export async function listTaskPositionsInColumn(
  boardId: string,
  columnId: string
): Promise<string[]> {
  const db = getDb();
  const rows = await db
    .select({ position: tasks.position })
    .from(tasks)
    .where(and(eq(tasks.boardId, boardId), eq(tasks.columnId, columnId)));

  return rows.map((row) => row.position);
}

/**
 * Lists comments for a task in chronological order with author email from auth.users.
 */
export async function listCommentsForTask(taskId: string): Promise<TaskCommentItem[]> {
  const db = getDb();
  const result = await db.execute(sql`
    SELECT
      c.id AS "id",
      c.task_id AS "taskId",
      c.author_id AS "authorId",
      u.email AS "authorEmail",
      c.body AS "body",
      c.created_at AS "createdAt"
    FROM public.comments c
    LEFT JOIN auth.users u ON u.id = c.author_id
    WHERE c.task_id = ${taskId}::uuid
    ORDER BY c.created_at ASC
  `);

  const items: TaskCommentItem[] = [];
  for (const raw of Array.from(result)) {
    const id = typeof raw.id === "string" ? raw.id : "";
    const rowTaskId = typeof raw.taskId === "string" ? raw.taskId : "";
    const authorId = typeof raw.authorId === "string" ? raw.authorId : "";
    const authorEmail = typeof raw.authorEmail === "string" ? raw.authorEmail : null;
    const body = typeof raw.body === "string" ? raw.body : "";
    const createdAt =
      raw.createdAt instanceof Date
        ? raw.createdAt.toISOString()
        : new Date(String(raw.createdAt ?? "")).toISOString();

    if (id && rowTaskId && authorId) {
      items.push({ id, taskId: rowTaskId, authorId, authorEmail, body, createdAt });
    }
  }

  return items;
}

/**
 * Loads a comment strictly scoped to `taskId`.
 */
export async function getCommentInTask(taskId: string, commentId: string): Promise<Comment | null> {
  const db = getDb();
  const [row] = await db
    .select()
    .from(comments)
    .where(and(eq(comments.id, commentId), eq(comments.taskId, taskId)))
    .limit(1);

  return row ?? null;
}
