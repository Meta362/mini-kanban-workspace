import Link from "next/link";
import { RegisterForm } from "@/components/auth/RegisterForm";

export default function RegisterPage() {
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
        </div>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Create account</h1>
        <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
          Start organizing boards and tasks in seconds.
        </p>

        <RegisterForm />
      </div>
    </main>
  );
}
