"use client";

import { useActionState } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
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
  const { t } = useLocale();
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
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
          noValidate
        >
          <input type="hidden" name="workspaceId" value={workspaceId} />
          <h2 className="text-base font-semibold">{t.workspaces.settingsTitle}</h2>

          {updateState.error ? (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
            >
              {updateState.error}
            </div>
          ) : null}

          {updateState.message ? (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
              {updateState.message}
            </div>
          ) : null}

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="settings-name"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {t.workspaces.workspaceNameLabel}
              </label>
              <input
                id="settings-name"
                name="name"
                type="text"
                required
                defaultValue={workspaceName}
                className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
              />
              {updateState.fieldErrors?.name?.[0] ? (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {updateState.fieldErrors.name[0]}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="settings-slug"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {t.workspaces.slugLabel}
              </label>
              <input
                id="settings-slug"
                name="slug"
                type="text"
                required
                defaultValue={workspaceSlug}
                className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
              />
              {updateState.fieldErrors?.slug?.[0] ? (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {updateState.fieldErrors.slug[0]}
                </p>
              ) : null}
            </div>
          </div>

          <button
            type="submit"
            disabled={isUpdating}
            className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            {isUpdating ? t.common.saving : t.kanban.saveChangesButton}
          </button>
        </form>
      ) : null}

      {canDelete ? (
        <form
          action={deleteFormAction}
          className="rounded-2xl border border-rose-200 bg-white p-6 shadow-2xs dark:border-rose-900/60 dark:bg-slate-900"
          noValidate
        >
          <input type="hidden" name="workspaceId" value={workspaceId} />
          <h2 className="text-base font-semibold text-rose-700 dark:text-rose-400">
            {t.workspaces.dangerZoneTitle}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {t.workspaces.dangerZoneDescPrefix}{" "}
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {workspaceName}
            </span>{" "}
            {t.workspaces.dangerZoneDescSuffix}
          </p>

          {deleteState.error ? (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
            >
              {deleteState.error}
            </div>
          ) : null}

          <div className="mt-4 flex flex-wrap gap-3">
            <label htmlFor="delete-confirm-name" className="sr-only">
              {t.workspaces.confirmWorkspaceNameAria}
            </label>
            <input
              id="delete-confirm-name"
              name="confirmName"
              type="text"
              required
              placeholder={workspaceName}
              className="min-w-[220px] flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
            />
            <button
              type="submit"
              disabled={isDeleting}
              className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
            >
              {isDeleting ? t.common.deleting : t.workspaces.deleteWorkspaceButton}
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
