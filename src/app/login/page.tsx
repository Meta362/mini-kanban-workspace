import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { sanitizeNextPath } from "@/lib/auth/schemas";

interface LoginPageProps {
  searchParams: Promise<{ next?: string; error?: string }>;
}

async function LoginFormLoader({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const nextPath = sanitizeNextPath(params.next);
  const initialError =
    params.error === "auth_callback_failed"
      ? "Authentication link could not be verified. Please try signing in again."
      : undefined;

  return <LoginForm nextPath={nextPath} initialError={initialError} />;
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-6 py-16 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="text-xs font-medium uppercase tracking-wider text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            Kanban Workspace
          </Link>
          <Link
            href="/demo"
            className="text-xs font-medium text-zinc-600 underline-offset-4 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            Try Demo Workspace
          </Link>
        </div>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
          Access your boards and team workspaces.
        </p>

        <Suspense
          fallback={
            <div className="mt-6 h-48 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800" />
          }
        >
          <LoginFormLoader searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
