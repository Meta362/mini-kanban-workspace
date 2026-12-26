import { z } from "zod";
import type { DemoBoardData, DemoWorkspaceState } from "@/lib/demo/seed-data";
import { getCurrentDemoState, updateDemoState } from "@/lib/demo/store";
import type { KanbanBoardAdapter } from "@/lib/kanban/adapter";
import { getNextPosition, sortByPosition } from "@/lib/kanban/ordering";
import type { WorkspaceRole } from "@/lib/kanban/permissions";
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
import type { BoardColumnData, BoardTaskItem, TaskCommentItem } from "@/lib/kanban/types";

export interface DemoActor {
  userId: string;
  email: string | null;
  role: WorkspaceRole;
}

export interface CreateDemoAdapterOptions {
  getActor: () => DemoActor;
  getState?: () => DemoWorkspaceState;
  updateState?: (updater: (prev: DemoWorkspaceState) => DemoWorkspaceState) => DemoWorkspaceState;
}

function findBoard(state: DemoWorkspaceState, boardId: string): DemoBoardData | undefined {
  return state.boards.find((b) => b.id === boardId);
}

function updateBoardColumns(
  state: DemoWorkspaceState,
  boardId: string,
  updater: (columns: BoardColumnData[]) => BoardColumnData[]
): DemoWorkspaceState {
  return {
    ...state,
    boards: state.boards.map((board) =>
      board.id === boardId ? { ...board, columns: updater(board.columns) } : board
    ),
  };
}

/**
 * Creates a client-side KanbanBoardAdapter that validates inputs with the same Zod schemas
 * and enforces the same RBAC/IDOR checks as the production Server Actions.
 */
export function createDemoAdapter(options: CreateDemoAdapterOptions): KanbanBoardAdapter {
  const readState = options.getState ?? getCurrentDemoState;
  const writeState = options.updateState ?? updateDemoState;

  return {
    async createColumn(input) {
      const parsed = createColumnSchema.safeParse(input);
      if (!parsed.success) {
        return {
          ok: false,
          error: "Please fix the highlighted fields.",
          fieldErrors: z.flattenError(parsed.error).fieldErrors,
        };
      }

      const actor = options.getActor();
      const state = readState();
      const board = findBoard(state, parsed.data.boardId);
      const authz = authorizeColumnManage(
        actor.role,
        board?.workspaceId,
        state.workspace.id,
        board?.id,
        parsed.data.boardId
      );
      if (!authz.ok) {
        return { ok: false, error: authz.error };
      }
      if (!board || parsed.data.workspaceId !== state.workspace.id) {
        return { ok: false, error: "Board not found in this workspace." };
      }

      const position = getNextPosition(board.columns.map((c) => c.position));
      const createdColumn: BoardColumnData = {
        id: crypto.randomUUID(),
        boardId: board.id,
        name: parsed.data.name,
        position,
        tasks: [],
      };

      writeState((prev) =>
        updateBoardColumns(prev, board.id, (cols) => sortByPosition([...cols, createdColumn]))
      );

      return { ok: true, data: createdColumn };
    },

    async renameColumn(input) {
      const parsed = renameColumnSchema.safeParse(input);
      if (!parsed.success) {
        return {
          ok: false,
          error: "Please fix the highlighted fields.",
          fieldErrors: z.flattenError(parsed.error).fieldErrors,
        };
      }

      const actor = options.getActor();
      const state = readState();
      const board = findBoard(state, parsed.data.boardId);
      const column = board?.columns.find((c) => c.id === parsed.data.columnId);

      const authz = authorizeColumnManage(
        actor.role,
        board?.workspaceId,
        state.workspace.id,
        column?.boardId,
        board?.id
      );
      if (!authz.ok) {
        return { ok: false, error: authz.error };
      }
      if (!board || !column || parsed.data.workspaceId !== state.workspace.id) {
        return { ok: false, error: "Column not found in this board." };
      }

      writeState((prev) =>
        updateBoardColumns(prev, board.id, (cols) =>
          cols.map((c) => (c.id === column.id ? { ...c, name: parsed.data.name } : c))
        )
      );

      return { ok: true, message: "Column renamed." };
    },

    async deleteColumn(input) {
      const parsed = deleteColumnSchema.safeParse(input);
      if (!parsed.success) {
        return { ok: false, error: "Invalid column deletion request." };
      }

      const actor = options.getActor();
      const state = readState();
      const board = findBoard(state, parsed.data.boardId);
      const column = board?.columns.find((c) => c.id === parsed.data.columnId);

      const authz = authorizeColumnManage(
        actor.role,
        board?.workspaceId,
        state.workspace.id,
        column?.boardId,
        board?.id
      );
      if (!authz.ok) {
        return { ok: false, error: authz.error };
      }
      if (!board || !column || parsed.data.workspaceId !== state.workspace.id) {
        return { ok: false, error: "Column not found in this board." };
      }

      const deletedTaskIds = new Set(column.tasks.map((t) => t.id));
      writeState((prev) => {
        const nextComments = { ...prev.commentsByTaskId };
        for (const taskId of deletedTaskIds) {
          delete nextComments[taskId];
        }
        return {
          ...updateBoardColumns(prev, board.id, (cols) => cols.filter((c) => c.id !== column.id)),
          commentsByTaskId: nextComments,
        };
      });

      return { ok: true, message: "Column deleted." };
    },

    async reorderColumn(input) {
      const parsed = reorderColumnSchema.safeParse(input);
      if (!parsed.success) {
        return { ok: false, error: "Invalid column reorder request." };
      }

      const actor = options.getActor();
      const state = readState();
      const board = findBoard(state, parsed.data.boardId);
      const column = board?.columns.find((c) => c.id === parsed.data.columnId);

      const authz = authorizeColumnManage(
        actor.role,
        board?.workspaceId,
        state.workspace.id,
        column?.boardId,
        board?.id
      );
      if (!authz.ok) {
        return { ok: false, error: authz.error };
      }
      if (!board || !column || parsed.data.workspaceId !== state.workspace.id) {
        return { ok: false, error: "Column not found in this board." };
      }

      writeState((prev) =>
        updateBoardColumns(prev, board.id, (cols) =>
          sortByPosition(
            cols.map((c) => (c.id === column.id ? { ...c, position: parsed.data.position } : c))
          )
        )
      );

      return { ok: true };
    },

    async createTask(input) {
      const parsed = createTaskSchema.safeParse(input);
      if (!parsed.success) {
        return {
          ok: false,
          error: "Please fix the highlighted fields.",
          fieldErrors: z.flattenError(parsed.error).fieldErrors,
        };
      }

      const actor = options.getActor();
      const state = readState();
      const board = findBoard(state, parsed.data.boardId);
      const column = board?.columns.find((c) => c.id === parsed.data.columnId);

      const authz = authorizeTaskWrite(
        actor.role,
        board?.workspaceId,
        state.workspace.id,
        column?.boardId,
        board?.id
      );
      if (!authz.ok) {
        return { ok: false, error: authz.error };
      }
      if (!board || !column || parsed.data.workspaceId !== state.workspace.id) {
        return { ok: false, error: "Column not found in this board." };
      }

      const position = getNextPosition(column.tasks.map((t) => t.position));
      const createdTask: BoardTaskItem = {
        id: crypto.randomUUID(),
        boardId: board.id,
        columnId: column.id,
        title: parsed.data.title,
        description: null,
        priority: parsed.data.priority,
        position,
        assigneeId: null,
        dueDate: null,
      };

      writeState((prev) =>
        updateBoardColumns(prev, board.id, (cols) =>
          cols.map((c) =>
            c.id === column.id ? { ...c, tasks: sortByPosition([...c.tasks, createdTask]) } : c
          )
        )
      );

      return { ok: true, data: createdTask };
    },

    async moveTask(input) {
      const parsed = moveTaskSchema.safeParse(input);
      if (!parsed.success) {
        return { ok: false, error: "Invalid task move request." };
      }

      const actor = options.getActor();
      const state = readState();
      const board = findBoard(state, parsed.data.boardId);
      const task = board?.columns.flatMap((c) => c.tasks).find((t) => t.id === parsed.data.taskId);
      const targetColumn = board?.columns.find((c) => c.id === parsed.data.targetColumnId);

      const taskAuthz = authorizeTaskWrite(
        actor.role,
        board?.workspaceId,
        state.workspace.id,
        task?.boardId,
        board?.id
      );
      if (!taskAuthz.ok) {
        return { ok: false, error: taskAuthz.error };
      }

      const colAuthz = authorizeTaskWrite(
        actor.role,
        board?.workspaceId,
        state.workspace.id,
        targetColumn?.boardId,
        board?.id
      );
      if (!colAuthz.ok) {
        return { ok: false, error: colAuthz.error };
      }

      if (!board || !task || !targetColumn || parsed.data.workspaceId !== state.workspace.id) {
        return { ok: false, error: "Task or target column not found in this board." };
      }

      const movedTask: BoardTaskItem = {
        ...task,
        columnId: targetColumn.id,
        position: parsed.data.position,
      };

      writeState((prev) =>
        updateBoardColumns(prev, board.id, (cols) =>
          cols.map((c) => {
            const withoutTask = c.tasks.filter((t) => t.id !== task.id);
            if (c.id === targetColumn.id) {
              return { ...c, tasks: sortByPosition([...withoutTask, movedTask]) };
            }
            return { ...c, tasks: withoutTask };
          })
        )
      );

      return { ok: true };
    },

    async deleteTask(input) {
      const parsed = deleteTaskSchema.safeParse(input);
      if (!parsed.success) {
        return { ok: false, error: "Invalid task deletion request." };
      }

      const actor = options.getActor();
      const state = readState();
      const board = findBoard(state, parsed.data.boardId);
      const task = board?.columns.flatMap((c) => c.tasks).find((t) => t.id === parsed.data.taskId);

      const authz = authorizeTaskWrite(
        actor.role,
        board?.workspaceId,
        state.workspace.id,
        task?.boardId,
        board?.id
      );
      if (!authz.ok) {
        return { ok: false, error: authz.error };
      }
      if (!board || !task || parsed.data.workspaceId !== state.workspace.id) {
        return { ok: false, error: "Task not found in this board." };
      }

      writeState((prev) => {
        const nextComments = { ...prev.commentsByTaskId };
        delete nextComments[task.id];
        return {
          ...updateBoardColumns(prev, board.id, (cols) =>
            cols.map((c) => ({ ...c, tasks: c.tasks.filter((t) => t.id !== task.id) }))
          ),
          commentsByTaskId: nextComments,
        };
      });

      return { ok: true, message: "Task deleted." };
    },

    async updateTask(input) {
      const parsed = updateTaskSchema.safeParse(input);
      if (!parsed.success) {
        return {
          ok: false,
          error: "Please fix the highlighted fields.",
          fieldErrors: z.flattenError(parsed.error).fieldErrors,
        };
      }

      const actor = options.getActor();
      const state = readState();
      const board = findBoard(state, parsed.data.boardId);
      const task = board?.columns.flatMap((c) => c.tasks).find((t) => t.id === parsed.data.taskId);

      const authz = authorizeTaskWrite(
        actor.role,
        board?.workspaceId,
        state.workspace.id,
        task?.boardId,
        board?.id
      );
      if (!authz.ok) {
        return { ok: false, error: authz.error };
      }
      if (!board || !task || parsed.data.workspaceId !== state.workspace.id) {
        return { ok: false, error: "Task not found in this board." };
      }

      let nextPosition = task.position;
      let nextColumnId = task.columnId;

      if (parsed.data.columnId !== task.columnId) {
        const targetColumn = board.columns.find((c) => c.id === parsed.data.columnId);
        if (!targetColumn) {
          return { ok: false, error: "Target column not found in this board." };
        }
        nextPosition = getNextPosition(targetColumn.tasks.map((t) => t.position));
        nextColumnId = targetColumn.id;
      }

      if (
        parsed.data.assigneeId &&
        !state.members.some((m) => m.userId === parsed.data.assigneeId)
      ) {
        return { ok: false, error: "Assignee must be a member of this workspace." };
      }

      const updatedTask: BoardTaskItem = {
        ...task,
        columnId: nextColumnId,
        position: nextPosition,
        title: parsed.data.title,
        description: parsed.data.description,
        priority: parsed.data.priority,
        assigneeId: parsed.data.assigneeId,
        dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate).toISOString() : null,
      };

      writeState((prev) =>
        updateBoardColumns(prev, board.id, (cols) =>
          cols.map((c) => {
            const withoutTask = c.tasks.filter((t) => t.id !== updatedTask.id);
            if (c.id === updatedTask.columnId) {
              return { ...c, tasks: sortByPosition([...withoutTask, updatedTask]) };
            }
            return { ...c, tasks: withoutTask };
          })
        )
      );

      return { ok: true, data: updatedTask, message: "Task updated." };
    },

    async listComments(input) {
      const parsed = listCommentsSchema.safeParse(input);
      if (!parsed.success) {
        return { ok: false, error: "Invalid comment list request." };
      }

      const actor = options.getActor();
      const state = readState();
      const board = findBoard(state, parsed.data.boardId);
      const task = board?.columns.flatMap((c) => c.tasks).find((t) => t.id === parsed.data.taskId);

      const authz = authorizeCommentRead(
        actor.role,
        board?.workspaceId,
        state.workspace.id,
        task?.boardId,
        board?.id
      );
      if (!authz.ok) {
        return { ok: false, error: authz.error };
      }
      if (!board || !task || parsed.data.workspaceId !== state.workspace.id) {
        return { ok: false, error: "Task not found in this board." };
      }

      const list = state.commentsByTaskId[task.id] ?? [];
      return { ok: true, data: list.map((item) => ({ ...item })) };
    },

    async createComment(input) {
      const parsed = createCommentSchema.safeParse(input);
      if (!parsed.success) {
        return {
          ok: false,
          error: "Please fix the highlighted fields.",
          fieldErrors: z.flattenError(parsed.error).fieldErrors,
        };
      }

      const actor = options.getActor();
      const state = readState();
      const board = findBoard(state, parsed.data.boardId);
      const task = board?.columns.flatMap((c) => c.tasks).find((t) => t.id === parsed.data.taskId);

      const authz = authorizeCommentCreate(
        actor.role,
        board?.workspaceId,
        state.workspace.id,
        task?.boardId,
        board?.id
      );
      if (!authz.ok) {
        return { ok: false, error: authz.error };
      }
      if (!board || !task || parsed.data.workspaceId !== state.workspace.id) {
        return { ok: false, error: "Task not found in this board." };
      }

      const created: TaskCommentItem = {
        id: crypto.randomUUID(),
        taskId: task.id,
        authorId: actor.userId,
        authorEmail: actor.email,
        body: parsed.data.body,
        createdAt: new Date().toISOString(),
      };

      writeState((prev) => ({
        ...prev,
        commentsByTaskId: {
          ...prev.commentsByTaskId,
          [task.id]: [...(prev.commentsByTaskId[task.id] ?? []), created],
        },
      }));

      return { ok: true, data: created };
    },

    async updateComment(input) {
      const parsed = updateCommentSchema.safeParse(input);
      if (!parsed.success) {
        return {
          ok: false,
          error: "Please fix the highlighted fields.",
          fieldErrors: z.flattenError(parsed.error).fieldErrors,
        };
      }

      const actor = options.getActor();
      const state = readState();
      const board = findBoard(state, parsed.data.boardId);
      const task = board?.columns.flatMap((c) => c.tasks).find((t) => t.id === parsed.data.taskId);
      if (!board || !task || parsed.data.workspaceId !== state.workspace.id) {
        return { ok: false, error: "Task not found in this board." };
      }

      const existingComments = state.commentsByTaskId[task.id] ?? [];
      const comment = existingComments.find((c) => c.id === parsed.data.commentId);
      if (!comment) {
        return { ok: false, error: "Comment not found on this task." };
      }

      const authz = authorizeCommentUpdate(
        actor.role,
        actor.userId,
        comment.authorId,
        comment.taskId,
        task.id
      );
      if (!authz.ok) {
        return { ok: false, error: authz.error };
      }

      const updated: TaskCommentItem = {
        ...comment,
        body: parsed.data.body,
      };

      writeState((prev) => ({
        ...prev,
        commentsByTaskId: {
          ...prev.commentsByTaskId,
          [task.id]: (prev.commentsByTaskId[task.id] ?? []).map((c) =>
            c.id === updated.id ? updated : c
          ),
        },
      }));

      return { ok: true, data: updated };
    },

    async deleteComment(input) {
      const parsed = deleteCommentSchema.safeParse(input);
      if (!parsed.success) {
        return { ok: false, error: "Invalid comment deletion request." };
      }

      const actor = options.getActor();
      const state = readState();
      const board = findBoard(state, parsed.data.boardId);
      const task = board?.columns.flatMap((c) => c.tasks).find((t) => t.id === parsed.data.taskId);
      if (!board || !task || parsed.data.workspaceId !== state.workspace.id) {
        return { ok: false, error: "Task not found in this board." };
      }

      const existingComments = state.commentsByTaskId[task.id] ?? [];
      const comment = existingComments.find((c) => c.id === parsed.data.commentId);
      if (!comment) {
        return { ok: false, error: "Comment not found on this task." };
      }

      const authz = authorizeCommentDelete(
        actor.role,
        actor.userId,
        comment.authorId,
        comment.taskId,
        task.id
      );
      if (!authz.ok) {
        return { ok: false, error: authz.error };
      }

      writeState((prev) => ({
        ...prev,
        commentsByTaskId: {
          ...prev.commentsByTaskId,
          [task.id]: (prev.commentsByTaskId[task.id] ?? []).filter((c) => c.id !== comment.id),
        },
      }));

      return { ok: true, message: "Comment deleted." };
    },
  };
}
