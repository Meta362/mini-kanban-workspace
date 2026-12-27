"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { formatLocalizedDate, getMemberDisplayName } from "@/lib/i18n/messages";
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
  const { locale, t } = useLocale();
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
          setCommentsError(t.kanban.errors.loadCommentsFailed);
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
  }, [adapter, workspaceId, boardId, task.id, t.kanban.errors.loadCommentsFailed]);

  async function handleTaskSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canEdit) {
      return;
    }
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setTaskError(t.kanban.errors.titleRequired);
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
      setTaskSavedNotice(t.kanban.savedNotice);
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
        setCommentsError(res.ok ? t.kanban.errors.postCommentFailed : res.error);
        return;
      }
      const created = res.data;
      setComments((prev) => [...prev, created]);
      setNewCommentBody("");
    } catch {
      setCommentsError(t.kanban.errors.postCommentFailed);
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
        setCommentsError(res.ok ? t.kanban.errors.updateCommentFailed : res.error);
        return;
      }
      const updated = res.data;
      setComments((prev) => prev.map((c) => (c.id === commentId ? updated : c)));
      setEditingCommentId(null);
      setEditingCommentBody("");
    } catch {
      setCommentsError(t.kanban.errors.updateCommentFailed);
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
      setCommentsError(t.kanban.errors.deleteCommentFailed);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.kanban.taskDetailsAria}
    >
      <aside
        className="flex h-full w-full max-w-lg flex-col overflow-y-auto border-l border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              {t.kanban.taskDetailsTitle}
            </h2>
            {!canEdit ? (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {t.kanban.readOnlyBadge}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.kanban.closeTaskDetailsAria}
            className="rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            Esc
          </button>
        </div>

        <form onSubmit={(e) => void handleTaskSubmit(e)} className="mt-5 space-y-4">
          {taskError ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
            >
              {taskError}
            </div>
          ) : null}

          <div>
            <label
              htmlFor="task-detail-title"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              {t.kanban.titleLabel}
            </label>
            <input
              id="task-detail-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={!canEdit}
              required
              className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-50 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50 dark:disabled:bg-slate-900"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-detail-status"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {t.kanban.statusLabel}
              </label>
              <select
                id="task-detail-status"
                value={columnId}
                onChange={(e) => setColumnId(e.target.value)}
                disabled={!canEdit}
                className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-50 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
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
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {t.kanban.priorityLabel}
              </label>
              <select
                id="task-detail-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                disabled={!canEdit}
                className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-50 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
              >
                <option value="low">{t.common.priorities.low}</option>
                <option value="medium">{t.common.priorities.medium}</option>
                <option value="high">{t.common.priorities.high}</option>
                <option value="urgent">{t.common.priorities.urgent}</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="task-detail-assignee"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {t.kanban.assigneeLabel}
              </label>
              <select
                id="task-detail-assignee"
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                disabled={!canEdit}
                className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-50 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
              >
                <option value="">{t.kanban.unassigned}</option>
                {members.map((member) => (
                  <option key={member.userId} value={member.userId}>
                    {getMemberDisplayName(member.email, member.userId, locale)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-detail-due-date"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {t.kanban.dueDateLabel}
              </label>
              <input
                id="task-detail-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                disabled={!canEdit}
                className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-50 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="task-detail-description"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              {t.kanban.descriptionLabel}
            </label>
            <textarea
              id="task-detail-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={!canEdit}
              placeholder={t.kanban.descriptionPlaceholder}
              className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-50 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
            />
          </div>

          {canEdit ? (
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => void handleDeleteTaskClick()}
                className="rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/50"
              >
                {t.kanban.deleteTaskButton}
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
                  className="rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                >
                  {isSavingTask ? t.common.saving : t.kanban.saveChangesButton}
                </button>
              </div>
            </div>
          ) : null}
        </form>

        <section className="mt-8 border-t border-slate-200 pt-5 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.kanban.commentsHeading} ({comments.length})
          </h3>

          {commentsError ? (
            <div
              role="alert"
              className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
            >
              {commentsError}
            </div>
          ) : null}

          <div className="mt-3 space-y-3">
            {isLoadingComments ? (
              <div className="space-y-2">
                <div className="h-14 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
                <div className="h-14 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
              </div>
            ) : comments.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.kanban.noComments}</p>
            ) : (
              comments.map((comment) => {
                const isAuthor = comment.authorId === currentUserId;
                const canEditThisComment = canPostComment && isAuthor;
                const canDeleteThisComment = canModerateComments || (canPostComment && isAuthor);
                const isEditing = editingCommentId === comment.id;
                const authorLabel = comment.authorEmail
                  ? getMemberDisplayName(comment.authorEmail, comment.authorId, locale)
                  : t.kanban.memberFallback;

                return (
                  <div
                    key={comment.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 truncate text-xs font-medium text-slate-800 dark:text-slate-200">
                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-indigo-100 text-[9px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                          {authorLabel.slice(0, 1).toUpperCase()}
                        </span>
                        <span className="truncate">{authorLabel}</span>
                      </span>
                      <span className="shrink-0 text-[11px] text-slate-400">
                        {formatLocalizedDate(comment.createdAt, locale)}
                      </span>
                    </div>

                    {isEditing ? (
                      <div className="mt-2 space-y-2">
                        <textarea
                          rows={2}
                          value={editingCommentBody}
                          onChange={(e) => setEditingCommentBody(e.target.value)}
                          aria-label={t.kanban.editCommentAria}
                          className="block w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50"
                        />
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCommentId(null);
                              setEditingCommentBody("");
                            }}
                            className="rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-800"
                          >
                            {t.common.cancel}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleUpdateComment(comment.id)}
                            className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700 dark:bg-indigo-500"
                          >
                            {t.common.save}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-700 dark:text-slate-300">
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
                                className="text-[11px] font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-300"
                              >
                                {t.common.edit}
                              </button>
                            ) : null}
                            {canDeleteThisComment ? (
                              <button
                                type="button"
                                onClick={() => void handleDeleteComment(comment.id)}
                                className="text-[11px] font-medium text-rose-600 hover:text-rose-700 dark:text-rose-400"
                              >
                                {t.common.delete}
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
                placeholder={t.kanban.newCommentPlaceholder}
                aria-label={t.kanban.newCommentAria}
                className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isPostingComment || !newCommentBody.trim()}
                  className="rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                >
                  {isPostingComment ? t.kanban.postingComment : t.kanban.postComment}
                </button>
              </div>
            </form>
          ) : null}
        </section>
      </aside>
    </div>
  );
}
