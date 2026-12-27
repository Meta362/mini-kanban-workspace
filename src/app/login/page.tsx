import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { sanitizeNextPath } from "@/lib/auth/schemas";

interface LoginPageProps {
  searchParams: Promise<{ next?: string; error?: string }>;
}

async function LoginFormLoader({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const nextPath = sanitizeNextPath(params.next);
  const hasCallbackError = params.error === "auth_callback_failed";

  return <LoginForm nextPath={nextPath} hasCallbackError={hasCallbackError} />;
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <AuthShell mode="login">
      <Suspense
        fallback={
          <div className="mt-6 h-48 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
        }
      >
        <LoginFormLoader searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
