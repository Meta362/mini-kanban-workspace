import {
  createColumnAction,
  createCommentAction,
  createTaskAction,
  deleteColumnAction,
  deleteCommentAction,
  deleteTaskAction,
  listTaskCommentsAction,
  moveTaskAction,
  renameColumnAction,
  reorderColumnAction,
  updateCommentAction,
  updateTaskAction,
} from "@/lib/kanban/actions";
import type {
  BoardColumnData,
  BoardTaskItem,
  KanbanActionResult,
  TaskCommentItem,
  TaskPriority,
} from "@/lib/kanban/types";

/**
 * Transport-agnostic adapter for Kanban board mutations and comment operations.
 * Allows KanbanBoard and TaskDetailDrawer to run against either Next.js Server Actions
 * or the client-side /demo sandbox without duplicating UI logic.
 */
export interface KanbanBoardAdapter {
  createColumn(input: {
    workspaceId: string;
    boardId: string;
    name: string;
  }): Promise<KanbanActionResult<BoardColumnData>>;
  renameColumn(input: {
    workspaceId: string;
    boardId: string;
    columnId: string;
    name: string;
  }): Promise<KanbanActionResult>;
  deleteColumn(input: {
    workspaceId: string;
    boardId: string;
    columnId: string;
  }): Promise<KanbanActionResult>;
  reorderColumn(input: {
    workspaceId: string;
    boardId: string;
    columnId: string;
    position: string;
  }): Promise<KanbanActionResult>;
  createTask(input: {
    workspaceId: string;
    boardId: string;
    columnId: string;
    title: string;
    priority?: TaskPriority;
  }): Promise<KanbanActionResult<BoardTaskItem>>;
  moveTask(input: {
    workspaceId: string;
    boardId: string;
    taskId: string;
    targetColumnId: string;
    position: string;
  }): Promise<KanbanActionResult>;
  deleteTask(input: {
    workspaceId: string;
    boardId: string;
    taskId: string;
  }): Promise<KanbanActionResult>;
  updateTask(input: {
    workspaceId: string;
    boardId: string;
    taskId: string;
    columnId: string;
    title: string;
    description?: string | null;
    priority: TaskPriority;
    assigneeId?: string | null;
    dueDate?: string | null;
  }): Promise<KanbanActionResult<BoardTaskItem>>;
  listComments(input: {
    workspaceId: string;
    boardId: string;
    taskId: string;
  }): Promise<KanbanActionResult<TaskCommentItem[]>>;
  createComment(input: {
    workspaceId: string;
    boardId: string;
    taskId: string;
    body: string;
  }): Promise<KanbanActionResult<TaskCommentItem>>;
  updateComment(input: {
    workspaceId: string;
    boardId: string;
    taskId: string;
    commentId: string;
    body: string;
  }): Promise<KanbanActionResult<TaskCommentItem>>;
  deleteComment(input: {
    workspaceId: string;
    boardId: string;
    taskId: string;
    commentId: string;
  }): Promise<KanbanActionResult>;
}

/**
 * Default production adapter backed by Next.js Server Actions + Drizzle + Supabase RLS.
 */
export const serverKanbanAdapter: KanbanBoardAdapter = {
  createColumn: createColumnAction,
  renameColumn: renameColumnAction,
  deleteColumn: deleteColumnAction,
  reorderColumn: reorderColumnAction,
  createTask: createTaskAction,
  moveTask: moveTaskAction,
  deleteTask: deleteTaskAction,
  updateTask: updateTaskAction,
  listComments: listTaskCommentsAction,
  createComment: createCommentAction,
  updateComment: updateCommentAction,
  deleteComment: deleteCommentAction,
};
