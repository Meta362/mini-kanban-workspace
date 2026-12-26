import {
  canComment,
  canEditTasks,
  canManageBoardStructure,
  canViewBoard,
  type WorkspaceRole,
} from "@/lib/kanban/permissions";
import type { AuthzResult } from "@/lib/workspaces/rbac";

/**
 * Verifies whether the actor can create, rename, reorder, or delete columns in a board,
 * and checks workspace/board ownership to prevent cross-workspace or cross-board IDOR.
 */
export function authorizeColumnManage(
  actorRole: WorkspaceRole | null,
  boardWorkspaceId?: string,
  expectedWorkspaceId?: string,
  columnBoardId?: string,
  expectedBoardId?: string
): AuthzResult {
  if (!actorRole) {
    return { ok: false, error: "You do not have access to this workspace." };
  }
  if (!canManageBoardStructure(actorRole)) {
    return { ok: false, error: "Only workspace owners and admins can manage columns." };
  }
  if (
    boardWorkspaceId !== undefined &&
    expectedWorkspaceId !== undefined &&
    boardWorkspaceId !== expectedWorkspaceId
  ) {
    return { ok: false, error: "Board does not belong to this workspace." };
  }
  if (
    columnBoardId !== undefined &&
    expectedBoardId !== undefined &&
    columnBoardId !== expectedBoardId
  ) {
    return { ok: false, error: "Column does not belong to this board." };
  }
  return { ok: true };
}

/**
 * Verifies whether the actor can create, move, or delete tasks in a board,
 * and checks workspace/board ownership to prevent cross-workspace or cross-board IDOR.
 */
export function authorizeTaskWrite(
  actorRole: WorkspaceRole | null,
  boardWorkspaceId?: string,
  expectedWorkspaceId?: string,
  entityBoardId?: string,
  expectedBoardId?: string
): AuthzResult {
  if (!actorRole) {
    return { ok: false, error: "You do not have access to this workspace." };
  }
  if (!canEditTasks(actorRole)) {
    return { ok: false, error: "Viewers have read-only access and cannot modify tasks." };
  }
  if (
    boardWorkspaceId !== undefined &&
    expectedWorkspaceId !== undefined &&
    boardWorkspaceId !== expectedWorkspaceId
  ) {
    return { ok: false, error: "Board does not belong to this workspace." };
  }
  if (
    entityBoardId !== undefined &&
    expectedBoardId !== undefined &&
    entityBoardId !== expectedBoardId
  ) {
    return { ok: false, error: "Item does not belong to this board." };
  }
  return { ok: true };
}

/**
 * Verifies whether the actor can read comments on a task, and checks workspace/board ownership.
 */
export function authorizeCommentRead(
  actorRole: WorkspaceRole | null,
  boardWorkspaceId?: string,
  expectedWorkspaceId?: string,
  taskBoardId?: string,
  expectedBoardId?: string
): AuthzResult {
  if (!actorRole || !canViewBoard(actorRole)) {
    return { ok: false, error: "You do not have access to this workspace." };
  }
  if (
    boardWorkspaceId !== undefined &&
    expectedWorkspaceId !== undefined &&
    boardWorkspaceId !== expectedWorkspaceId
  ) {
    return { ok: false, error: "Board does not belong to this workspace." };
  }
  if (
    taskBoardId !== undefined &&
    expectedBoardId !== undefined &&
    taskBoardId !== expectedBoardId
  ) {
    return { ok: false, error: "Task does not belong to this board." };
  }
  return { ok: true };
}

/**
 * Verifies whether the actor can create a comment on a task (owner, admin, member).
 */
export function authorizeCommentCreate(
  actorRole: WorkspaceRole | null,
  boardWorkspaceId?: string,
  expectedWorkspaceId?: string,
  taskBoardId?: string,
  expectedBoardId?: string
): AuthzResult {
  if (!actorRole) {
    return { ok: false, error: "You do not have access to this workspace." };
  }
  if (!canComment(actorRole)) {
    return { ok: false, error: "Viewers have read-only access and cannot post comments." };
  }
  if (
    boardWorkspaceId !== undefined &&
    expectedWorkspaceId !== undefined &&
    boardWorkspaceId !== expectedWorkspaceId
  ) {
    return { ok: false, error: "Board does not belong to this workspace." };
  }
  if (
    taskBoardId !== undefined &&
    expectedBoardId !== undefined &&
    taskBoardId !== expectedBoardId
  ) {
    return { ok: false, error: "Task does not belong to this board." };
  }
  return { ok: true };
}

/**
 * Verifies whether the actor can update a comment (author only, non-viewer, matching task).
 */
export function authorizeCommentUpdate(
  actorRole: WorkspaceRole | null,
  actorUserId: string,
  commentAuthorId: string,
  commentTaskId?: string,
  expectedTaskId?: string
): AuthzResult {
  if (!actorRole) {
    return { ok: false, error: "You do not have access to this workspace." };
  }
  if (!canComment(actorRole)) {
    return { ok: false, error: "Viewers have read-only access and cannot edit comments." };
  }
  if (
    commentTaskId !== undefined &&
    expectedTaskId !== undefined &&
    commentTaskId !== expectedTaskId
  ) {
    return { ok: false, error: "Comment does not belong to this task." };
  }
  if (actorUserId !== commentAuthorId) {
    return { ok: false, error: "You can only edit your own comments." };
  }
  return { ok: true };
}

/**
 * Verifies whether the actor can delete a comment (author, or workspace owner/admin).
 */
export function authorizeCommentDelete(
  actorRole: WorkspaceRole | null,
  actorUserId: string,
  commentAuthorId: string,
  commentTaskId?: string,
  expectedTaskId?: string
): AuthzResult {
  if (!actorRole) {
    return { ok: false, error: "You do not have access to this workspace." };
  }
  if (
    commentTaskId !== undefined &&
    expectedTaskId !== undefined &&
    commentTaskId !== expectedTaskId
  ) {
    return { ok: false, error: "Comment does not belong to this task." };
  }
  if (canManageBoardStructure(actorRole)) {
    return { ok: true };
  }
  if (canComment(actorRole) && actorUserId === commentAuthorId) {
    return { ok: true };
  }
  return { ok: false, error: "You do not have permission to delete this comment." };
}
