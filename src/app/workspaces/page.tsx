import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CreateWorkspaceForm } from "@/components/workspaces/CreateWorkspaceForm";
import { WorkspaceHeader } from "@/components/workspaces/WorkspaceHeader";
import { isDatabaseConfigured } from "@/lib/env";
import { listUserWorkspaces } from "@/lib/workspaces/queries";
import { getAuthenticatedUser } from "@/lib/workspaces/rbac";

async function WorkspacesContent() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login?next=/workspaces");
  }

  const dbConfigured = isDatabaseConfigured();
  const workspaces = dbConfigured ? await listUserWorkspaces(user.id) : [];

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <WorkspaceHeader userEmail={user.email} workspaces={workspaces} />

      <main className="mx-auto max-w-5xl space-y-8 px-6 py-10">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Workspaces</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Select a workspace to manage boards and team members, or create a new one.
          </p>
        </div>

        {!dbConfigured ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
            <p className="font-medium">Database connection not configured</p>
            <p className="mt-1 text-xs">
              Add <code className="font-mono">DATABASE_URL</code> to{" "}
              <code className="font-mono">.env.local</code> and push the schema with{" "}
              <code className="font-mono">npm run db:push</code>.
            </p>
          </div>
        ) : (
          <>
            {workspaces.length === 0 ? (
              <section className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
                <h2 className="text-base font-medium">No workspaces yet</h2>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  Create your first workspace below to get started.
                </p>
              </section>
            ) : (
              <section
                aria-label="Your workspaces"
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              >
                {workspaces.map((ws) => (
                  <Link
                    key={ws.id}
                    href={`/workspaces/${ws.slug}`}
                    className="group rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-base font-semibold text-zinc-900 group-hover:underline dark:text-zinc-100">
                        {ws.name}
                      </h2>
                      <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium capitalize text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                        {ws.role}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">/{ws.slug}</p>
                    <p className="mt-4 text-xs font-medium text-zinc-600 dark:text-zinc-300">
                      {ws.boardCount} {ws.boardCount === 1 ? "board" : "boards"}
                    </p>
                  </Link>
                ))}
              </section>
            )}

            <CreateWorkspaceForm />
          </>
        )}
      </main>
    </div>
  );
}

export default function WorkspacesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-50 px-6 py-10 text-sm text-zinc-500 dark:bg-zinc-950 dark:text-zinc-400">
          Loading workspaces...
        </div>
      }
    >
      <WorkspacesContent />
    </Suspense>
  );
}
