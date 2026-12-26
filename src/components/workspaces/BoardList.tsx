"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import type { Board } from "@/db/schema";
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
    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      {isEditing ? (
        <form action={renameFormAction} className="space-y-3" noValidate>
          <input type="hidden" name="workspaceId" value={workspaceId} />
          <input type="hidden" name="boardId" value={board.id} />
          <input
            type="text"
            name="title"
            defaultValue={board.title}
            required
            aria-label="Board title"
            className="block w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-400"
          />
          {renameState.error ? (
            <p className="text-xs text-red-600 dark:text-red-400">{renameState.error}</p>
          ) : null}
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={isRenaming}
              className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900"
            >
              {isRenaming ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-col justify-between gap-4">
          <div>
            <Link
              href={`/workspaces/${workspaceSlug}/boards/${board.id}`}
              className="text-base font-semibold text-zinc-900 hover:underline dark:text-zinc-100"
            >
              {board.title}
            </Link>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Created {new Date(board.createdAt).toLocaleDateString()}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <Link
              href={`/workspaces/${workspaceSlug}/boards/${board.id}`}
              className="text-xs font-medium text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
            >
              Open board &rarr;
            </Link>

            {canManage ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                >
                  Rename
                </button>
                <form action={deleteFormAction}>
                  <input type="hidden" name="workspaceId" value={workspaceId} />
                  <input type="hidden" name="boardId" value={board.id} />
                  <button
                    type="submit"
                    disabled={isDeleting}
                    className="text-xs font-medium text-red-600 hover:text-red-700 disabled:opacity-60 dark:text-red-400"
                  >
                    {isDeleting ? "Deleting..." : "Delete"}
                  </button>
                </form>
              </div>
            ) : null}
          </div>

          {deleteState.error ? (
            <p className="text-xs text-red-600 dark:text-red-400">{deleteState.error}</p>
          ) : null}
        </div>
      )}
    </div>
  );
}

export function BoardList({ workspaceId, workspaceSlug, role, boards }: BoardListProps) {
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
          className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
          noValidate
        >
          <input type="hidden" name="workspaceId" value={workspaceId} />
          <label
            htmlFor="new-board-title"
            className="block text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
          >
            New board
          </label>
          <div className="mt-2 flex flex-wrap gap-3">
            <input
              id="new-board-title"
              name="title"
              type="text"
              required
              placeholder="e.g. Product Roadmap"
              className="min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-400"
            />
            <button
              type="submit"
              disabled={isCreating}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {isCreating ? "Creating..." : "Create board"}
            </button>
          </div>
          {createState.error ? (
            <p className="mt-2 text-xs text-red-600 dark:text-red-400">{createState.error}</p>
          ) : null}
          {createState.fieldErrors?.title?.[0] ? (
            <p className="mt-2 text-xs text-red-600 dark:text-red-400">
              {createState.fieldErrors.title[0]}
            </p>
          ) : null}
        </form>
      ) : null}

      {boards.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="text-base font-medium">No boards yet</h3>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {canManage
              ? "Create your first board above to start organizing tasks."
              : "Ask a workspace owner or admin to create a board."}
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
