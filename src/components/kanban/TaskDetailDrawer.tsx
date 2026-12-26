"use client";

import { useEffect, useState, type FormEvent } from "react";
import { serverKanbanAdapter, type KanbanBoardAdapter } from "@/lib/kanban/adapter";
import {
  canComment,
  canEditTasks,
  canManageBoardStructure,
  type WorkspaceRole,
} from "@/lib/kanban/permissions";
import type {
  BoardColumnData,
  BoardMemberOption,
  BoardTaskItem,
  TaskCommentItem,
  TaskPriority,
} from "@/lib/kanban/types";

interface TaskDetailDrawerProps {
  workspaceId: string;
  boardId: string;
  role: WorkspaceRole;
  currentUserId: string;
  task: BoardTaskItem;
  columns: readonly BoardColumnData[];
  members: readonly BoardMemberOption[];
  adapter?: KanbanBoardAdapter;
  onClose: () => void;
  onSaveTask: (input: {
    taskId: string;
    columnId: string;
    title: string;
    description: string | null;
    priority: TaskPriority;
    assigneeId: string | null;
    dueDate: string | null;
  }) => Promise<string | null>;
  onDeleteTask: (columnId: string, taskId: string) => Promise<void>;
}

function toDateInputValue(isoDate: string | null): string {
  if (!isoDate) {
    return "";
  }
  return isoDate.slice(0, 10);
}

export function TaskDetailDrawer({
  workspaceId,
  boardId,
  role,
  currentUserId,
  task,
  columns,
  members,
  adapter = serverKanbanAdapter,
  onClose,
  onSaveTask,
  onDeleteTask,
}: TaskDetailDrawerProps) {
  const canEdit = canEditTasks(role);
  const canPostComment = canComment(role);
  const canModerateComments = canManageBoardStructure(role);

  const [title, setTitle] = useState(task.title);
  const [columnId, setColumnId] = useState(task.columnId);
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [assigneeId, setAssigneeId] = useState(task.assigneeId ?? "");
  const [dueDate, setDueDate] = useState(toDateInputValue(task.dueDate));
  const [description, setDescription] = useState(task.description ?? "");
  const [isSavingTask, setIsSavingTask] = useState(false);
  const [taskError, setTaskError] = useState<string | null>(null);
  const [taskSavedNotice, setTaskSavedNotice] = useState<string | null>(null);

  const [comments, setComments] = useState<TaskCommentItem[]>([]);
  const [isLoadingComments, setIsLoadingComments] = useState(true);
  const [commentsError, setCommentsError] = useState<string | null>(null);
  const [newCommentBody, setNewCommentBody] = useState("");
  const [isPostingComment, setIsPostingComment] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingCommentBody, setEditingCommentBody] = useState("");

  useEffect(() => {
    let cancelled = false;

    void adapter
      .listComments({
        workspaceId,
        boardId,
        taskId: task.id,
      })
      .then((res) => {
        if (cancelled) {
          return;
        }
        if (!res.ok) {
          setCommentsError(res.error);
          setComments([]);
        } else {
          setCommentsError(null);
          setComments(res.data ?? []);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCommentsError("Failed to load comments.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingComments(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [adapter, workspaceId, boardId, task.id]);

  async function handleTaskSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canEdit) {
      return;
    }
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setTaskError("Task title is required.");
      return;
    }

    setTaskError(null);
    setTaskSavedNotice(null);
    setIsSavingTask(true);

    const err = await onSaveTask({
      taskId: task.id,
      columnId,
      title: trimmedTitle,
      description: description.trim() ? description.trim() : null,
      priority,
      assigneeId: assigneeId || null,
      dueDate: dueDate || null,
    });

    setIsSavingTask(false);
    if (err) {
      setTaskError(err);
    } else {
      setTaskSavedNotice("Saved");
    }
  }

  async function handleDeleteTaskClick() {
    if (!canEdit) {
      return;
    }
    onClose();
    await onDeleteTask(task.columnId, task.id);
  }

  async function handleCreateComment(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = newCommentBody.trim();
    if (!trimmed || !canPostComment) {
      return;
    }

    setCommentsError(null);
    setIsPostingComment(true);
    try {
      const res = await adapter.createComment({
        workspaceId,
        boardId,
        taskId: task.id,
        body: trimmed,
      });
      if (!res.ok || !res.data) {
        setCommentsError(res.ok ? "Failed to post comment." : res.error);
        return;
      }
      const created = res.data;
      setComments((prev) => [...prev, created]);
      setNewCommentBody("");
    } catch {
      setCommentsError("Failed to post comment.");
    } finally {
      setIsPostingComment(false);
    }
  }

  async function handleUpdateComment(commentId: string) {
    const trimmed = editingCommentBody.trim();
    if (!trimmed) {
      return;
    }

    setCommentsError(null);
    try {
      const res = await adapter.updateComment({
        workspaceId,
        boardId,
        taskId: task.id,
        commentId,
        body: trimmed,
      });
      if (!res.ok || !res.data) {
        setCommentsError(res.ok ? "Failed to update comment." : res.error);
        return;
      }
      const updated = res.data;
      setComments((prev) => prev.map((c) => (c.id === commentId ? updated : c)));
      setEditingCommentId(null);
      setEditingCommentBody("");
    } catch {
      setCommentsError("Failed to update comment.");
    }
  }

  async function handleDeleteComment(commentId: string) {
    setCommentsError(null);
    const snapshot = comments;
    setComments((prev) => prev.filter((c) => c.id !== commentId));

    try {
      const res = await adapter.deleteComment({
        workspaceId,
        boardId,
        taskId: task.id,
        commentId,
      });
      if (!res.ok) {
        setComments(snapshot);
        setCommentsError(res.error);
      }
    } catch {
      setComments(snapshot);
      setCommentsError("Failed to delete comment.");
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Task details"
    >
      <aside
        className="flex h-full w-full max-w-lg flex-col overflow-y-auto border-l border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
              Task details
            </h2>
            {!canEdit ? (
              <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                Read-only
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close task details"
            className="rounded-lg px-2.5 py-1 text-xs font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            Esc
          </button>
        </div>

        <form onSubmit={(e) => void handleTaskSubmit(e)} className="mt-5 space-y-4">
          {taskError ? (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
            >
              {taskError}
            </div>
          ) : null}

          <div>
            <label
              htmlFor="task-detail-title"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Title
            </label>
            <input
              id="task-detail-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={!canEdit}
              required
              className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none disabled:bg-zinc-50 disabled:text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:disabled:bg-zinc-900"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-detail-status"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Status
              </label>
              <select
                id="task-detail-status"
                value={columnId}
                onChange={(e) => setColumnId(e.target.value)}
                disabled={!canEdit}
                className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none disabled:bg-zinc-50 disabled:text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
              >
                {columns.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-detail-priority"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Priority
              </label>
              <select
                id="task-detail-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                disabled={!canEdit}
                className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none disabled:bg-zinc-50 disabled:text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="task-detail-assignee"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Assignee
              </label>
              <select
                id="task-detail-assignee"
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                disabled={!canEdit}
                className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none disabled:bg-zinc-50 disabled:text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
              >
                <option value="">Unassigned</option>
                {members.map((member) => (
                  <option key={member.userId} value={member.userId}>
                    {member.email ?? member.userId.slice(0, 8)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-detail-due-date"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Due date
              </label>
              <input
                id="task-detail-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                disabled={!canEdit}
                className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none disabled:bg-zinc-50 disabled:text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="task-detail-description"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Description
            </label>
            <textarea
              id="task-detail-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={!canEdit}
              placeholder="Add acceptance criteria, notes, or links..."
              className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none disabled:bg-zinc-50 disabled:text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
            />
          </div>

          {canEdit ? (
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => void handleDeleteTaskClick()}
                className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/50"
              >
                Delete task
              </button>
              <div className="flex items-center gap-2">
                {taskSavedNotice ? (
                  <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    {taskSavedNotice}
                  </span>
                ) : null}
                <button
                  type="submit"
                  disabled={isSavingTask}
                  className="rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  {isSavingTask ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          ) : null}
        </form>

        <section className="mt-8 border-t border-zinc-200 pt-5 dark:border-zinc-800">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Comments ({comments.length})
          </h3>

          {commentsError ? (
            <div
              role="alert"
              className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
            >
              {commentsError}
            </div>
          ) : null}

          <div className="mt-3 space-y-3">
            {isLoadingComments ? (
              <div className="space-y-2">
                <div className="h-14 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800" />
                <div className="h-14 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800" />
              </div>
            ) : comments.length === 0 ? (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                No comments yet. Start the discussion below.
              </p>
            ) : (
              comments.map((comment) => {
                const isAuthor = comment.authorId === currentUserId;
                const canEditThisComment = canPostComment && isAuthor;
                const canDeleteThisComment = canModerateComments || (canPostComment && isAuthor);
                const isEditing = editingCommentId === comment.id;

                return (
                  <div
                    key={comment.id}
                    className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-medium text-zinc-800 dark:text-zinc-200">
                        {comment.authorEmail ?? "Member"}
                      </span>
                      <span className="shrink-0 text-[11px] text-zinc-400">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    {isEditing ? (
                      <div className="mt-2 space-y-2">
                        <textarea
                          rows={2}
                          value={editingCommentBody}
                          onChange={(e) => setEditingCommentBody(e.target.value)}
                          aria-label="Edit comment"
                          className="block w-full rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
                        />
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCommentId(null);
                              setEditingCommentBody("");
                            }}
                            className="rounded px-2 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-200 dark:text-zinc-400 dark:hover:bg-zinc-800"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleUpdateComment(comment.id)}
                            className="rounded bg-zinc-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                          {comment.body}
                        </p>
                        {canEditThisComment || canDeleteThisComment ? (
                          <div className="mt-2 flex items-center gap-2">
                            {canEditThisComment ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCommentId(comment.id);
                                  setEditingCommentBody(comment.body);
                                }}
                                className="text-[11px] font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                              >
                                Edit
                              </button>
                            ) : null}
                            {canDeleteThisComment ? (
                              <button
                                type="button"
                                onClick={() => void handleDeleteComment(comment.id)}
                                className="text-[11px] font-medium text-red-600 hover:text-red-700 dark:text-red-400"
                              >
                                Delete
                              </button>
                            ) : null}
                          </div>
                        ) : null}
                      </>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {canPostComment ? (
            <form onSubmit={(e) => void handleCreateComment(e)} className="mt-4 space-y-2">
              <textarea
                rows={2}
                value={newCommentBody}
                onChange={(e) => setNewCommentBody(e.target.value)}
                placeholder="Write a comment..."
                aria-label="New comment"
                className="block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isPostingComment || !newCommentBody.trim()}
                  className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  {isPostingComment ? "Posting..." : "Post comment"}
                </button>
              </div>
            </form>
          ) : null}
        </section>
      </aside>
    </div>
  );
}
