"use client";

import { useActionState, useState } from "react";
import { createWorkspaceAction, type WorkspaceActionState } from "@/lib/workspaces/actions";
import { slugifyWorkspaceName } from "@/lib/workspaces/schemas";

const initialState: WorkspaceActionState = {};

export function CreateWorkspaceForm() {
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
      className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
      noValidate
    >
      <h2 className="text-base font-semibold">Create a workspace</h2>
      <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
        Workspaces isolate boards, tasks, and team permissions.
      </p>

      {state.error ? (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          {state.error}
        </div>
      ) : null}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="workspace-name"
            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Workspace name
          </label>
          <input
            id="workspace-name"
            name="name"
            type="text"
            required
            value={name}
            onChange={(event) => handleNameChange(event.target.value)}
            placeholder="Acme Engineering"
            className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-400"
          />
          {state.fieldErrors?.name?.[0] ? (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {state.fieldErrors.name[0]}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="workspace-slug"
            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            URL slug
          </label>
          <input
            id="workspace-slug"
            name="slug"
            type="text"
            value={slug}
            onChange={(event) => handleSlugChange(event.target.value)}
            placeholder="acme-engineering"
            className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-400"
          />
          {state.fieldErrors?.slug?.[0] ? (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {state.fieldErrors.slug[0]}
            </p>
          ) : null}
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="mt-4 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        {isPending ? "Creating..." : "Create workspace"}
      </button>
    </form>
  );
}
