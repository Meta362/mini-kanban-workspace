"use client";

import { useActionState, useState } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { createWorkspaceAction, type WorkspaceActionState } from "@/lib/workspaces/actions";
import { slugifyWorkspaceName } from "@/lib/workspaces/schemas";

const initialState: WorkspaceActionState = {};

export function CreateWorkspaceForm() {
  const { t } = useLocale();
  const [state, formAction, isPending] = useActionState(createWorkspaceAction, initialState);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);

  function handleNameChange(value: string) {
    setName(value);
    if (!slugEdited) {
      setSlug(slugifyWorkspaceName(value));
    }
  }

  function handleSlugChange(value: string) {
    setSlugEdited(true);
    setSlug(value);
  }

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
      noValidate
    >
      <h2 className="text-base font-semibold">{t.workspaces.createWorkspaceTitle}</h2>
      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
        {t.workspaces.createWorkspaceSubtitle}
      </p>

      {state.error ? (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
        >
          {state.error}
        </div>
      ) : null}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="workspace-name"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            {t.workspaces.workspaceNameLabel}
          </label>
          <input
            id="workspace-name"
            name="name"
            type="text"
            required
            value={name}
            onChange={(event) => handleNameChange(event.target.value)}
            placeholder={t.workspaces.workspaceNamePlaceholder}
            className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
          />
          {state.fieldErrors?.name?.[0] ? (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
              {state.fieldErrors.name[0]}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="workspace-slug"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            {t.workspaces.slugLabel}
          </label>
          <input
            id="workspace-slug"
            name="slug"
            type="text"
            value={slug}
            onChange={(event) => handleSlugChange(event.target.value)}
            placeholder={t.workspaces.slugPlaceholder}
            className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
          />
          {state.fieldErrors?.slug?.[0] ? (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
              {state.fieldErrors.slug[0]}
            </p>
          ) : null}
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
      >
        {isPending ? t.workspaces.creatingWorkspace : t.workspaces.createWorkspaceButton}
      </button>
    </form>
  );
}
