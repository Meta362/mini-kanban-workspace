"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { loginAction, type AuthActionState } from "@/lib/auth/actions";
import { translateAuthError } from "@/lib/i18n/messages";

interface LoginFormProps {
  nextPath: string;
  hasCallbackError?: boolean;
}

const initialState: AuthActionState = {};

export function LoginForm({ nextPath, hasCallbackError = false }: LoginFormProps) {
  const { locale, t } = useLocale();
  const [state, formAction, isPending] = useActionState(loginAction, initialState);

  const rawError = state.error ?? (hasCallbackError ? t.auth.callbackFailed : undefined);
  const errorMessage = rawError ? translateAuthError(rawError, locale) : undefined;
  const emailError = state.fieldErrors?.email?.[0]
    ? translateAuthError(state.fieldErrors.email[0], locale)
    : undefined;
  const passwordError = state.fieldErrors?.password?.[0]
    ? translateAuthError(state.fieldErrors.password[0], locale)
    : undefined;

  return (
    <form action={formAction} className="mt-6 space-y-4" noValidate>
      <input type="hidden" name="next" value={nextPath} />

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
        >
          {errorMessage}
        </div>
      ) : null}

      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          {t.auth.emailLabel}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder={t.auth.emailPlaceholder}
          className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50 dark:focus:border-indigo-400"
        />
        {emailError ? (
          <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{emailError}</p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="password"
          className="block text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          {t.auth.passwordLabel}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder={t.auth.passwordPlaceholderSignIn}
          className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50 dark:focus:border-indigo-400"
        />
        {passwordError ? (
          <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{passwordError}</p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
      >
        {isPending ? t.auth.signingIn : t.common.signIn}
      </button>

      <p className="text-center text-sm text-slate-600 dark:text-slate-400">
        {t.auth.needAccount}{" "}
        <Link
          href="/register"
          className="font-medium text-indigo-600 underline-offset-4 hover:underline dark:text-indigo-400"
        >
          {t.auth.createOne}
        </Link>
      </p>
    </form>
  );
}
