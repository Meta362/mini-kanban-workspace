"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import type { Board } from "@/db/schema";
import { formatLocalizedDate } from "@/lib/i18n/messages";
import { canManageBoardStructure, type WorkspaceRole } from "@/lib/kanban/permissions";
import {
  createBoardAction,
  deleteBoardAction,
  renameBoardAction,
  type WorkspaceActionState,
} from "@/lib/workspaces/actions";

interface BoardListProps {
  workspaceId: string;
  workspaceSlug: string;
  role: WorkspaceRole;
  boards: Board[];
}

const initialState: WorkspaceActionState = {};

function BoardCard({
  board,
  workspaceId,
  workspaceSlug,
  canManage,
}: {
  board: Board;
  workspaceId: string;
  workspaceSlug: string;
  canManage: boolean;
}) {
  const { locale, t } = useLocale();
  const [isEditing, setIsEditing] = useState(false);
  const [renameState, renameFormAction, isRenaming] = useActionState(
    renameBoardAction,
    initialState
  );
  const [deleteState, deleteFormAction, isDeleting] = useActionState(
    deleteBoardAction,
    initialState
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-indigo-200 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-900">
      {isEditing ? (
        <form action={renameFormAction} className="space-y-3" noValidate>
          <input type="hidden" name="workspaceId" value={workspaceId} />
          <input type="hidden" name="boardId" value={board.id} />
          <input
            type="text"
            name="title"
            defaultValue={board.title}
            required
            aria-label={t.workspaces.boardTitleAria}
            className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
          />
          {renameState.error ? (
            <p className="text-xs text-rose-600 dark:text-rose-400">{renameState.error}</p>
          ) : null}
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={isRenaming}
              className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-60 dark:bg-indigo-500"
            >
              {isRenaming ? t.common.saving : t.common.save}
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {t.common.cancel}
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-col justify-between gap-4">
          <div>
            <Link
              href={`/workspaces/${workspaceSlug}/boards/${board.id}`}
              className="text-base font-semibold text-slate-900 hover:text-indigo-600 hover:underline dark:text-slate-100 dark:hover:text-indigo-400"
            >
              {board.title}
            </Link>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t.workspaces.createdPrefix}{" "}
              {formatLocalizedDate(board.createdAt.toISOString(), locale)}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <Link
              href={`/workspaces/${workspaceSlug}/boards/${board.id}`}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              {t.workspaces.openBoard} &rarr;
            </Link>

            {canManage ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                >
                  {t.common.rename}
                </button>
                <form action={deleteFormAction}>
                  <input type="hidden" name="workspaceId" value={workspaceId} />
                  <input type="hidden" name="boardId" value={board.id} />
                  <button
                    type="submit"
                    disabled={isDeleting}
                    className="text-xs font-medium text-rose-600 hover:text-rose-700 disabled:opacity-60 dark:text-rose-400"
                  >
                    {isDeleting ? t.common.deleting : t.common.delete}
                  </button>
                </form>
              </div>
            ) : null}
          </div>

          {deleteState.error ? (
            <p className="text-xs text-rose-600 dark:text-rose-400">{deleteState.error}</p>
          ) : null}
        </div>
      )}
    </div>
  );
}

export function BoardList({ workspaceId, workspaceSlug, role, boards }: BoardListProps) {
  const { t } = useLocale();
  const canManage = canManageBoardStructure(role);
  const [createState, createFormAction, isCreating] = useActionState(
    createBoardAction,
    initialState
  );

  return (
    <div className="mt-8 space-y-6">
      {canManage ? (
        <form
          action={createFormAction}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
          noValidate
        >
          <input type="hidden" name="workspaceId" value={workspaceId} />
          <label
            htmlFor="new-board-title"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            {t.workspaces.newBoardLabel}
          </label>
          <div className="mt-2 flex flex-wrap gap-3">
            <input
              id="new-board-title"
              name="title"
              type="text"
              required
              placeholder={t.workspaces.newBoardPlaceholder}
              className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
            />
            <button
              type="submit"
              disabled={isCreating}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              {isCreating ? t.workspaces.creatingBoard : t.workspaces.createBoardButton}
            </button>
          </div>
          {createState.error ? (
            <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">{createState.error}</p>
          ) : null}
          {createState.fieldErrors?.title?.[0] ? (
            <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">
              {createState.fieldErrors.title[0]}
            </p>
          ) : null}
        </form>
      ) : null}

      {boards.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-medium">{t.workspaces.noBoardsTitle}</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {canManage ? t.workspaces.noBoardsManage : t.workspaces.noBoardsViewer}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {boards.map((board) => (
            <BoardCard
              key={board.id}
              board={board}
              workspaceId={workspaceId}
              workspaceSlug={workspaceSlug}
              canManage={canManage}
            />
          ))}
        </div>
      )}
    </div>
  );
}
