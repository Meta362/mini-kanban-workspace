"use client";

import { useActionState } from "react";
import {
  canDeleteWorkspace,
  canUpdateWorkspace,
  type WorkspaceRole,
} from "@/lib/kanban/permissions";
import {
  deleteWorkspaceAction,
  updateWorkspaceAction,
  type WorkspaceActionState,
} from "@/lib/workspaces/actions";

interface WorkspaceSettingsFormProps {
  workspaceId: string;
  workspaceName: string;
  workspaceSlug: string;
  role: WorkspaceRole;
}

const initialState: WorkspaceActionState = {};

export function WorkspaceSettingsForm({
  workspaceId,
  workspaceName,
  workspaceSlug,
  role,
}: WorkspaceSettingsFormProps) {
  const canUpdate = canUpdateWorkspace(role);
  const canDelete = canDeleteWorkspace(role);

  const [updateState, updateFormAction, isUpdating] = useActionState(
    updateWorkspaceAction,
    initialState
  );
  const [deleteState, deleteFormAction, isDeleting] = useActionState(
    deleteWorkspaceAction,
    initialState
  );

  if (!canUpdate && !canDelete) {
    return null;
  }

  return (
    <div className="space-y-6">
      {canUpdate ? (
        <form
          action={updateFormAction}
          className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
          noValidate
        >
          <input type="hidden" name="workspaceId" value={workspaceId} />
          <h2 className="text-base font-semibold">Workspace settings</h2>

          {updateState.error ? (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
            >
              {updateState.error}
            </div>
          ) : null}

          {updateState.message ? (
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
              {updateState.message}
            </div>
          ) : null}

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="settings-name"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Workspace name
              </label>
              <input
                id="settings-name"
                name="name"
                type="text"
                required
                defaultValue={workspaceName}
                className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-400"
              />
              {updateState.fieldErrors?.name?.[0] ? (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {updateState.fieldErrors.name[0]}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="settings-slug"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                URL slug
              </label>
              <input
                id="settings-slug"
                name="slug"
                type="text"
                required
                defaultValue={workspaceSlug}
                className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-400"
              />
              {updateState.fieldErrors?.slug?.[0] ? (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {updateState.fieldErrors.slug[0]}
                </p>
              ) : null}
            </div>
          </div>

          <button
            type="submit"
            disabled={isUpdating}
            className="mt-4 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {isUpdating ? "Saving..." : "Save changes"}
          </button>
        </form>
      ) : null}

      {canDelete ? (
        <form
          action={deleteFormAction}
          className="rounded-xl border border-red-200 bg-white p-6 shadow-sm dark:border-red-900/60 dark:bg-zinc-900"
          noValidate
        >
          <input type="hidden" name="workspaceId" value={workspaceId} />
          <h2 className="text-base font-semibold text-red-700 dark:text-red-400">Danger zone</h2>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            Deleting this workspace permanently removes all boards, columns, tasks, and comments.
            Type{" "}
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">{workspaceName}</span>{" "}
            to confirm.
          </p>

          {deleteState.error ? (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
            >
              {deleteState.error}
            </div>
          ) : null}

          <div className="mt-4 flex flex-wrap gap-3">
            <label htmlFor="delete-confirm-name" className="sr-only">
              Confirm workspace name
            </label>
            <input
              id="delete-confirm-name"
              name="confirmName"
              type="text"
              required
              placeholder={workspaceName}
              className="min-w-[220px] flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-red-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
            />
            <button
              type="submit"
              disabled={isDeleting}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
            >
              {isDeleting ? "Deleting..." : "Delete workspace"}
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
