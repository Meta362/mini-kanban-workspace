import type { WorkspaceRole } from "@/lib/kanban/permissions";

export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface BoardMemberOption {
  userId: string;
  email: string | null;
  role: WorkspaceRole;
}

export interface TaskCommentItem {
  id: string;
  taskId: string;
  authorId: string;
  authorEmail: string | null;
  body: string;
  createdAt: string;
}

export interface BoardFilterState {
  q: string;
  status: string;
  priority: TaskPriority | "";
  assignee: string;
}

export interface BoardTaskItem {
  id: string;
  boardId: string;
  columnId: string;
  title: string;
  description: string | null;
  priority: TaskPriority;
  position: string;
  assigneeId: string | null;
  dueDate: string | null;
}

export interface BoardColumnData {
  id: string;
  boardId: string;
  name: string;
  position: string;
  tasks: BoardTaskItem[];
}

export type KanbanActionResult<T = undefined> =
  | {
      ok: true;
      data?: T;
      message?: string;
    }
  | {
      ok: false;
      error: string;
      fieldErrors?: Record<string, string[] | undefined>;
    };
