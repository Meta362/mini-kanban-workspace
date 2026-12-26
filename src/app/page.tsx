import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-6 py-16 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <div className="w-full max-w-2xl rounded-xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Portfolio Project
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Kanban Workspace</h1>
        <p className="mt-3 text-base leading-7 text-zinc-600 dark:text-zinc-400">
          A minimal Trello/Linear-style workspace built with Next.js, TypeScript, Tailwind CSS,
          Drizzle ORM, and Supabase.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href="/demo"
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Try Demo Workspace
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Create account
          </Link>
          <Link
            href="/workspaces"
            className="px-2 py-2 text-sm font-medium text-zinc-600 underline-offset-4 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            Workspaces
          </Link>
        </div>

        <ul className="mt-6 grid grid-cols-1 gap-2 border-t border-zinc-100 pt-5 text-xs text-zinc-600 sm:grid-cols-2 dark:border-zinc-800 dark:text-zinc-400">
          <li>Drag &amp; Drop with Fractional Indexing</li>
          <li>RBAC + Supabase Row-Level Security</li>
          <li>URL-Synced Filters &amp; Shortcuts (C, /, Esc)</li>
          <li>Optimistic UI with Automatic Rollback</li>
        </ul>

        <div className="mt-5 flex items-center gap-3 text-sm text-zinc-500 dark:text-zinc-400">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
          <span>Interactive demo ready — no sign-up required</span>
        </div>
      </div>
    </main>
  );
}
