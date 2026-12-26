"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { columns, comments, tasks } from "@/db/schema";
import { isDatabaseConfigured } from "@/lib/env";
import { getNextPosition } from "@/lib/kanban/ordering";
import {
  getColumnInBoard,
  getCommentInTask,
  getTaskInBoard,
  listColumnPositions,
  listCommentsForTask,
  listTaskPositionsInColumn,
} from "@/lib/kanban/queries";
import {
  authorizeColumnManage,
  authorizeCommentCreate,
  authorizeCommentDelete,
  authorizeCommentRead,
  authorizeCommentUpdate,
  authorizeTaskWrite,
} from "@/lib/kanban/rbac";
import {
  createColumnSchema,
  createCommentSchema,
  createTaskSchema,
  deleteColumnSchema,
  deleteCommentSchema,
  deleteTaskSchema,
  listCommentsSchema,
  moveTaskSchema,
  renameColumnSchema,
  reorderColumnSchema,
  updateCommentSchema,
  updateTaskSchema,
} from "@/lib/kanban/schemas";
import type {
  BoardColumnData,
  BoardTaskItem,
  KanbanActionResult,
  TaskCommentItem,
  TaskPriority,
} from "@/lib/kanban/types";
import {
  getBoardInWorkspace,
  getWorkspaceById,
  getWorkspaceMembership,
} from "@/lib/workspaces/queries";
import { getAuthenticatedUser } from "@/lib/workspaces/rbac";

async function verifyBoardContext(workspaceId: string, boardId: string) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { ok: false as const, error: "You must be signed in." };
  }
  if (!isDatabaseConfigured()) {
    return { ok: false as const, error: "DATABASE_URL is not configured yet." };
  }

  const [membership, workspace, board] = await Promise.all([
    getWorkspaceMembership(workspaceId, user.id),
    getWorkspaceById(workspaceId),
    getBoardInWorkspace(workspaceId, boardId),
  ]);

  if (!workspace || !membership) {
    return { ok: false as const, error: "You do not have access to this workspace." };
  }
  if (!board) {
    return { ok: false as const, error: "Board not found in this workspace." };
  }

  return {
    ok: true as const,
    user,
    role: membership.role,
    workspace,
    board,
  };
}

/**
 * Creates a new column at the end of a board (owner or admin only).
 */
export async function createColumnAction(input: {
  workspaceId: string;
  boardId: string;
  name: string;
}): Promise<KanbanActionResult<BoardColumnData>> {
  const parsed = createColumnSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const ctx = await verifyBoardContext(parsed.data.workspaceId, parsed.data.boardId);
  if (!ctx.ok) {
    return { ok: false, error: ctx.error };
  }

  const authz = authorizeColumnManage(
    ctx.role,
    ctx.board.workspaceId,
    ctx.workspace.id,
    ctx.board.id,
    parsed.data.boardId
  );
  if (!authz.ok) {
    return { ok: false, error: authz.error };
  }

  const existingPositions = await listColumnPositions(ctx.board.id);
  const position = getNextPosition(existingPositions);

  const db = getDb();
  const [created] = await db
    .insert(columns)
    .values({
      boardId: ctx.board.id,
      name: parsed.data.name,
      position,
    })
    .returning();

  if (!created) {
    return { ok: false, error: "Could not create column." };
  }

  revalidatePath(`/workspaces/${ctx.workspace.slug}/boards/${ctx.board.id}`);
  return {
    ok: true,
    data: {
      id: created.id,
      boardId: created.boardId,
      name: created.name,
      position: created.position,
      tasks: [],
    },
  };
}

/**
 * Renames a column inside a board (owner or admin only).
 */
export async function renameColumnAction(input: {
  workspaceId: string;
  boardId: string;
  columnId: string;
  name: string;
}): Promise<KanbanActionResult> {
  const parsed = renameColumnSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const ctx = await verifyBoardContext(parsed.data.workspaceId, parsed.data.boardId);
  if (!ctx.ok) {
    return { ok: false, error: ctx.error };
  }

  const column = await getColumnInBoard(ctx.board.id, parsed.data.columnId);
  const authz = authorizeColumnManage(
    ctx.role,
    ctx.board.workspaceId,
    ctx.workspace.id,
    column?.boardId,
    ctx.board.id
  );
  if (!authz.ok) {
    return { ok: false, error: authz.error };
  }
  if (!column) {
    return { ok: false, error: "Column not found in this board." };
  }

  const db = getDb();
  await db
    .update(columns)
    .set({ name: parsed.data.name })
    .where(and(eq(columns.id, column.id), eq(columns.boardId, ctx.board.id)));

  revalidatePath(`/workspaces/${ctx.workspace.slug}/boards/${ctx.board.id}`);
  return { ok: true, message: "Column renamed." };
}

/**
 * Deletes a column and cascades its tasks (owner or admin only).
 */
export async function deleteColumnAction(input: {
  workspaceId: string;
  boardId: string;
  columnId: string;
}): Promise<KanbanActionResult> {
  const parsed = deleteColumnSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid column deletion request." };
  }

  const ctx = await verifyBoardContext(parsed.data.workspaceId, parsed.data.boardId);
  if (!ctx.ok) {
    return { ok: false, error: ctx.error };
  }

  const column = await getColumnInBoard(ctx.board.id, parsed.data.columnId);
  const authz = authorizeColumnManage(
    ctx.role,
    ctx.board.workspaceId,
    ctx.workspace.id,
    column?.boardId,
    ctx.board.id
  );
  if (!authz.ok) {
    return { ok: false, error: authz.error };
  }
  if (!column) {
    return { ok: false, error: "Column not found in this board." };
  }

  const db = getDb();
  await db.delete(columns).where(and(eq(columns.id, column.id), eq(columns.boardId, ctx.board.id)));

  revalidatePath(`/workspaces/${ctx.workspace.slug}/boards/${ctx.board.id}`);
  return { ok: true, message: "Column deleted." };
}

/**
 * Updates a single column's fractional-index position (owner or admin only).
 */
export async function reorderColumnAction(input: {
  workspaceId: string;
  boardId: string;
  columnId: string;
  position: string;
}): Promise<KanbanActionResult> {
  const parsed = reorderColumnSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid column reorder request." };
  }

  const ctx = await verifyBoardContext(parsed.data.workspaceId, parsed.data.boardId);
  if (!ctx.ok) {
    return { ok: false, error: ctx.error };
  }

  const column = await getColumnInBoard(ctx.board.id, parsed.data.columnId);
  const authz = authorizeColumnManage(
    ctx.role,
    ctx.board.workspaceId,
    ctx.workspace.id,
    column?.boardId,
    ctx.board.id
  );
  if (!authz.ok) {
    return { ok: false, error: authz.error };
  }
  if (!column) {
    return { ok: false, error: "Column not found in this board." };
  }

  const db = getDb();
  await db
    .update(columns)
    .set({ position: parsed.data.position })
    .where(and(eq(columns.id, column.id), eq(columns.boardId, ctx.board.id)));

  revalidatePath(`/workspaces/${ctx.workspace.slug}/boards/${ctx.board.id}`);
  return { ok: true };
}

/**
 * Creates a task at the end of a column (owner, admin, or member).
 */
export async function createTaskAction(input: {
  workspaceId: string;
  boardId: string;
  columnId: string;
  title: string;
  priority?: TaskPriority;
}): Promise<KanbanActionResult<BoardTaskItem>> {
  const parsed = createTaskSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const ctx = await verifyBoardContext(parsed.data.workspaceId, parsed.data.boardId);
  if (!ctx.ok) {
    return { ok: false, error: ctx.error };
  }

  const column = await getColumnInBoard(ctx.board.id, parsed.data.columnId);
  const authz = authorizeTaskWrite(
    ctx.role,
    ctx.board.workspaceId,
    ctx.workspace.id,
    column?.boardId,
    ctx.board.id
  );
  if (!authz.ok) {
    return { ok: false, error: authz.error };
  }
  if (!column) {
    return { ok: false, error: "Column not found in this board." };
  }

  const existingPositions = await listTaskPositionsInColumn(ctx.board.id, column.id);
  const position = getNextPosition(existingPositions);

  const db = getDb();
  const [created] = await db
    .insert(tasks)
    .values({
      boardId: ctx.board.id,
      columnId: column.id,
      title: parsed.data.title,
      priority: parsed.data.priority,
      position,
      createdBy: ctx.user.id,
    })
    .returning();

  if (!created) {
    return { ok: false, error: "Could not create task." };
  }

  revalidatePath(`/workspaces/${ctx.workspace.slug}/boards/${ctx.board.id}`);
  return {
    ok: true,
    data: {
      id: created.id,
      boardId: created.boardId,
      columnId: created.columnId,
      title: created.title,
      description: created.description,
      priority: created.priority,
      position: created.position,
      assigneeId: created.assigneeId,
      dueDate: created.dueDate ? created.dueDate.toISOString() : null,
    },
  };
}

/**
 * Moves a task to a target column and fractional-index position in a single row update.
 */
export async function moveTaskAction(input: {
  workspaceId: string;
  boardId: string;
  taskId: string;
  targetColumnId: string;
  position: string;
}): Promise<KanbanActionResult> {
  const parsed = moveTaskSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid task move request." };
  }

  const ctx = await verifyBoardContext(parsed.data.workspaceId, parsed.data.boardId);
  if (!ctx.ok) {
    return { ok: false, error: ctx.error };
  }

  const [task, targetColumn] = await Promise.all([
    getTaskInBoard(ctx.board.id, parsed.data.taskId),
    getColumnInBoard(ctx.board.id, parsed.data.targetColumnId),
  ]);

  const taskAuthz = authorizeTaskWrite(
    ctx.role,
    ctx.board.workspaceId,
    ctx.workspace.id,
    task?.boardId,
    ctx.board.id
  );
  if (!taskAuthz.ok) {
    return { ok: false, error: taskAuthz.error };
  }

  const columnAuthz = authorizeTaskWrite(
    ctx.role,
    ctx.board.workspaceId,
    ctx.workspace.id,
    targetColumn?.boardId,
    ctx.board.id
  );
  if (!columnAuthz.ok) {
    return { ok: false, error: columnAuthz.error };
  }

  if (!task || !targetColumn) {
    return { ok: false, error: "Task or target column not found in this board." };
  }

  const db = getDb();
  await db
    .update(tasks)
    .set({
      columnId: targetColumn.id,
      position: parsed.data.position,
      updatedAt: new Date(),
    })
    .where(and(eq(tasks.id, task.id), eq(tasks.boardId, ctx.board.id)));

  revalidatePath(`/workspaces/${ctx.workspace.slug}/boards/${ctx.board.id}`);
  return { ok: true };
}

/**
 * Deletes a single task from a board (owner, admin, or member).
 */
export async function deleteTaskAction(input: {
  workspaceId: string;
  boardId: string;
  taskId: string;
}): Promise<KanbanActionResult> {
  const parsed = deleteTaskSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid task deletion request." };
  }

  const ctx = await verifyBoardContext(parsed.data.workspaceId, parsed.data.boardId);
  if (!ctx.ok) {
    return { ok: false, error: ctx.error };
  }

  const task = await getTaskInBoard(ctx.board.id, parsed.data.taskId);
  const authz = authorizeTaskWrite(
    ctx.role,
    ctx.board.workspaceId,
    ctx.workspace.id,
    task?.boardId,
    ctx.board.id
  );
  if (!authz.ok) {
    return { ok: false, error: authz.error };
  }
  if (!task) {
    return { ok: false, error: "Task not found in this board." };
  }

  const db = getDb();
  await db.delete(tasks).where(and(eq(tasks.id, task.id), eq(tasks.boardId, ctx.board.id)));

  revalidatePath(`/workspaces/${ctx.workspace.slug}/boards/${ctx.board.id}`);
  return { ok: true, message: "Task deleted." };
}

/**
 * Updates task details (title, description, priority, status/column, assignee, dueDate).
 */
export async function updateTaskAction(input: {
  workspaceId: string;
  boardId: string;
  taskId: string;
  columnId: string;
  title: string;
  description?: string | null;
  priority: TaskPriority;
  assigneeId?: string | null;
  dueDate?: string | null;
}): Promise<KanbanActionResult<BoardTaskItem>> {
  const parsed = updateTaskSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const ctx = await verifyBoardContext(parsed.data.workspaceId, parsed.data.boardId);
  if (!ctx.ok) {
    return { ok: false, error: ctx.error };
  }

  const task = await getTaskInBoard(ctx.board.id, parsed.data.taskId);
  const taskAuthz = authorizeTaskWrite(
    ctx.role,
    ctx.board.workspaceId,
    ctx.workspace.id,
    task?.boardId,
    ctx.board.id
  );
  if (!taskAuthz.ok) {
    return { ok: false, error: taskAuthz.error };
  }
  if (!task) {
    return { ok: false, error: "Task not found in this board." };
  }

  let nextPosition = task.position;
  let nextColumnId = task.columnId;

  if (parsed.data.columnId !== task.columnId) {
    const targetColumn = await getColumnInBoard(ctx.board.id, parsed.data.columnId);
    const columnAuthz = authorizeTaskWrite(
      ctx.role,
      ctx.board.workspaceId,
      ctx.workspace.id,
      targetColumn?.boardId,
      ctx.board.id
    );
    if (!columnAuthz.ok) {
      return { ok: false, error: columnAuthz.error };
    }
    if (!targetColumn) {
      return { ok: false, error: "Target column not found in this board." };
    }

    const existingPositions = await listTaskPositionsInColumn(ctx.board.id, targetColumn.id);
    nextPosition = getNextPosition(existingPositions);
    nextColumnId = targetColumn.id;
  }

  if (parsed.data.assigneeId) {
    const assigneeMembership = await getWorkspaceMembership(
      ctx.workspace.id,
      parsed.data.assigneeId
    );
    if (!assigneeMembership) {
      return { ok: false, error: "Assignee must be a member of this workspace." };
    }
  }

  const db = getDb();
  const [updated] = await db
    .update(tasks)
    .set({
      columnId: nextColumnId,
      position: nextPosition,
      title: parsed.data.title,
      description: parsed.data.description,
      priority: parsed.data.priority,
      assigneeId: parsed.data.assigneeId,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
      updatedAt: new Date(),
    })
    .where(and(eq(tasks.id, task.id), eq(tasks.boardId, ctx.board.id)))
    .returning();

  if (!updated) {
    return { ok: false, error: "Could not update task." };
  }

  revalidatePath(`/workspaces/${ctx.workspace.slug}/boards/${ctx.board.id}`);
  return {
    ok: true,
    data: {
      id: updated.id,
      boardId: updated.boardId,
      columnId: updated.columnId,
      title: updated.title,
      description: updated.description,
      priority: updated.priority,
      position: updated.position,
      assigneeId: updated.assigneeId,
      dueDate: updated.dueDate ? updated.dueDate.toISOString() : null,
    },
    message: "Task updated.",
  };
}

/**
 * Lists comments for a task inside a board (any workspace member including viewer).
 */
export async function listTaskCommentsAction(input: {
  workspaceId: string;
  boardId: string;
  taskId: string;
}): Promise<KanbanActionResult<TaskCommentItem[]>> {
  const parsed = listCommentsSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid comment list request." };
  }

  const ctx = await verifyBoardContext(parsed.data.workspaceId, parsed.data.boardId);
  if (!ctx.ok) {
    return { ok: false, error: ctx.error };
  }

  const task = await getTaskInBoard(ctx.board.id, parsed.data.taskId);
  const authz = authorizeCommentRead(
    ctx.role,
    ctx.board.workspaceId,
    ctx.workspace.id,
    task?.boardId,
    ctx.board.id
  );
  if (!authz.ok) {
    return { ok: false, error: authz.error };
  }
  if (!task) {
    return { ok: false, error: "Task not found in this board." };
  }

  const items = await listCommentsForTask(task.id);
  return { ok: true, data: items };
}

/**
 * Creates a comment on a task (owner, admin, or member).
 */
export async function createCommentAction(input: {
  workspaceId: string;
  boardId: string;
  taskId: string;
  body: string;
}): Promise<KanbanActionResult<TaskCommentItem>> {
  const parsed = createCommentSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const ctx = await verifyBoardContext(parsed.data.workspaceId, parsed.data.boardId);
  if (!ctx.ok) {
    return { ok: false, error: ctx.error };
  }

  const task = await getTaskInBoard(ctx.board.id, parsed.data.taskId);
  const authz = authorizeCommentCreate(
    ctx.role,
    ctx.board.workspaceId,
    ctx.workspace.id,
    task?.boardId,
    ctx.board.id
  );
  if (!authz.ok) {
    return { ok: false, error: authz.error };
  }
  if (!task) {
    return { ok: false, error: "Task not found in this board." };
  }

  const db = getDb();
  const [created] = await db
    .insert(comments)
    .values({
      taskId: task.id,
      authorId: ctx.user.id,
      body: parsed.data.body,
    })
    .returning();

  if (!created) {
    return { ok: false, error: "Could not post comment." };
  }

  revalidatePath(`/workspaces/${ctx.workspace.slug}/boards/${ctx.board.id}`);
  return {
    ok: true,
    data: {
      id: created.id,
      taskId: created.taskId,
      authorId: created.authorId,
      authorEmail: ctx.user.email,
      body: created.body,
      createdAt: created.createdAt.toISOString(),
    },
  };
}

/**
 * Updates an existing comment (author only, non-viewer).
 */
export async function updateCommentAction(input: {
  workspaceId: string;
  boardId: string;
  taskId: string;
  commentId: string;
  body: string;
}): Promise<KanbanActionResult<TaskCommentItem>> {
  const parsed = updateCommentSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const ctx = await verifyBoardContext(parsed.data.workspaceId, parsed.data.boardId);
  if (!ctx.ok) {
    return { ok: false, error: ctx.error };
  }

  const task = await getTaskInBoard(ctx.board.id, parsed.data.taskId);
  if (!task) {
    return { ok: false, error: "Task not found in this board." };
  }

  const comment = await getCommentInTask(task.id, parsed.data.commentId);
  if (!comment) {
    return { ok: false, error: "Comment not found on this task." };
  }

  const authz = authorizeCommentUpdate(
    ctx.role,
    ctx.user.id,
    comment.authorId,
    comment.taskId,
    task.id
  );
  if (!authz.ok) {
    return { ok: false, error: authz.error };
  }

  const db = getDb();
  const [updated] = await db
    .update(comments)
    .set({ body: parsed.data.body })
    .where(and(eq(comments.id, comment.id), eq(comments.taskId, task.id)))
    .returning();

  if (!updated) {
    return { ok: false, error: "Could not update comment." };
  }

  revalidatePath(`/workspaces/${ctx.workspace.slug}/boards/${ctx.board.id}`);
  return {
    ok: true,
    data: {
      id: updated.id,
      taskId: updated.taskId,
      authorId: updated.authorId,
      authorEmail: ctx.user.email,
      body: updated.body,
      createdAt: updated.createdAt.toISOString(),
    },
  };
}

/**
 * Deletes a comment (author, or workspace owner/admin).
 */
export async function deleteCommentAction(input: {
  workspaceId: string;
  boardId: string;
  taskId: string;
  commentId: string;
}): Promise<KanbanActionResult> {
  const parsed = deleteCommentSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid comment deletion request." };
  }

  const ctx = await verifyBoardContext(parsed.data.workspaceId, parsed.data.boardId);
  if (!ctx.ok) {
    return { ok: false, error: ctx.error };
  }

  const task = await getTaskInBoard(ctx.board.id, parsed.data.taskId);
  if (!task) {
    return { ok: false, error: "Task not found in this board." };
  }

  const comment = await getCommentInTask(task.id, parsed.data.commentId);
  if (!comment) {
    return { ok: false, error: "Comment not found on this task." };
  }

  const authz = authorizeCommentDelete(
    ctx.role,
    ctx.user.id,
    comment.authorId,
    comment.taskId,
    task.id
  );
  if (!authz.ok) {
    return { ok: false, error: authz.error };
  }

  const db = getDb();
  await db.delete(comments).where(and(eq(comments.id, comment.id), eq(comments.taskId, task.id)));

  revalidatePath(`/workspaces/${ctx.workspace.slug}/boards/${ctx.board.id}`);
  return { ok: true, message: "Comment deleted." };
}
