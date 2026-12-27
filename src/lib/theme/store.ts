export type ThemeMode = "light" | "dark";

export const THEME_STORAGE_KEY = "mini-kanban-theme-v1";
export const DEFAULT_THEME: ThemeMode = "light";

const SERVER_SNAPSHOT: ThemeMode = DEFAULT_THEME;
let clientSnapshot: ThemeMode | null = null;
const listeners = new Set<() => void>();

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === "light" || value === "dark";
}

export function loadThemeMode(storage?: Pick<Storage, "getItem">): ThemeMode | null {
  const target = storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
  if (!target) {
    return null;
  }

  try {
    const raw = target.getItem(THEME_STORAGE_KEY);
    return isThemeMode(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function saveThemeMode(theme: ThemeMode, storage?: Pick<Storage, "setItem">): void {
  const target = storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
  if (!target) {
    return;
  }

  try {
    target.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

function ensureClientSnapshot(): ThemeMode {
  if (clientSnapshot === null) {
    clientSnapshot = loadThemeMode() ?? DEFAULT_THEME;
  }
  return clientSnapshot;
}

export function getThemeServerSnapshot(): ThemeMode {
  return SERVER_SNAPSHOT;
}

export function getThemeClientSnapshot(): ThemeMode {
  return ensureClientSnapshot();
}

export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setTheme(next: ThemeMode): void {
  clientSnapshot = next;
  saveThemeMode(next);
  notifyListeners();
}

export function toggleTheme(): ThemeMode {
  const next: ThemeMode = ensureClientSnapshot() === "dark" ? "light" : "dark";
  setTheme(next);
  return next;
}

export function resetThemeStoreForTests(): void {
  clientSnapshot = null;
}
