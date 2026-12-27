import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/types";

export const LOCALE_STORAGE_KEY = "mini-kanban-locale-v1";

const SERVER_SNAPSHOT: Locale = DEFAULT_LOCALE;
let clientSnapshot: Locale | null = null;
const listeners = new Set<() => void>();

export function isLocale(value: unknown): value is Locale {
  return value === "km" || value === "en";
}

export function loadLocale(storage?: Pick<Storage, "getItem">): Locale | null {
  const target = storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
  if (!target) {
    return null;
  }

  try {
    const raw = target.getItem(LOCALE_STORAGE_KEY);
    return isLocale(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function saveLocale(locale: Locale, storage?: Pick<Storage, "setItem">): void {
  const target = storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
  if (!target) {
    return;
  }

  try {
    target.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

function ensureClientSnapshot(): Locale {
  if (clientSnapshot === null) {
    clientSnapshot = loadLocale() ?? DEFAULT_LOCALE;
  }
  return clientSnapshot;
}

export function getLocaleServerSnapshot(): Locale {
  return SERVER_SNAPSHOT;
}

export function getLocaleClientSnapshot(): Locale {
  return ensureClientSnapshot();
}

export function subscribeLocale(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setLocale(next: Locale): void {
  clientSnapshot = next;
  saveLocale(next);
  notifyListeners();
}

export function resetLocaleStoreForTests(): void {
  clientSnapshot = null;
}
