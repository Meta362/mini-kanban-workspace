"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { registerAction, type AuthActionState } from "@/lib/auth/actions";
import { translateAuthError } from "@/lib/i18n/messages";

const initialState: AuthActionState = {};

export function RegisterForm() {
  const { locale, t } = useLocale();
  const [state, formAction, isPending] = useActionState(registerAction, initialState);

  const errorMessage = state.error ? translateAuthError(state.error, locale) : undefined;
  const infoMessage = state.message ? translateAuthError(state.message, locale) : undefined;
  const emailError = state.fieldErrors?.email?.[0]
    ? translateAuthError(state.fieldErrors.email[0], locale)
    : undefined;
  const passwordError = state.fieldErrors?.password?.[0]
    ? translateAuthError(state.fieldErrors.password[0], locale)
    : undefined;
  const confirmPasswordError = state.fieldErrors?.confirmPassword?.[0]
    ? translateAuthError(state.fieldErrors.confirmPassword[0], locale)
    : undefined;

  return (
    <form action={formAction} className="mt-6 space-y-4" noValidate>
      {errorMessage ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
        >
          {errorMessage}
        </div>
      ) : null}

      {infoMessage ? (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          {infoMessage}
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
          autoComplete="new-password"
          required
          placeholder={t.auth.passwordPlaceholderRegister}
          className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50 dark:focus:border-indigo-400"
        />
        {passwordError ? (
          <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{passwordError}</p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="confirmPassword"
          className="block text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          {t.auth.confirmPasswordLabel}
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          placeholder={t.auth.confirmPasswordPlaceholder}
          className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50 dark:focus:border-indigo-400"
        />
        {confirmPasswordError ? (
          <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{confirmPasswordError}</p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
      >
        {isPending ? t.auth.creatingAccount : t.common.createAccount}
      </button>

      <p className="text-center text-sm text-slate-600 dark:text-slate-400">
        {t.auth.alreadyHaveAccount}{" "}
        <Link
          href="/login"
          className="font-medium text-indigo-600 underline-offset-4 hover:underline dark:text-indigo-400"
        >
          {t.common.signIn}
        </Link>
      </p>
    </form>
  );
}
