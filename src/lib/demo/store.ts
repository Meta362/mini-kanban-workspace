import { createDemoWorkspaceState, type DemoWorkspaceState } from "@/lib/demo/seed-data";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/types";

export const DEMO_STORAGE_KEY = "mini-kanban-demo-v2";

export interface DemoStoreSnapshot {
  state: DemoWorkspaceState;
  revision: number;
}

const SERVER_SNAPSHOT_KM: DemoStoreSnapshot = {
  state: createDemoWorkspaceState("km"),
  revision: 0,
};

const SERVER_SNAPSHOT_EN: DemoStoreSnapshot = {
  state: createDemoWorkspaceState("en"),
  revision: 0,
};

let clientSnapshot: DemoStoreSnapshot | null = null;
const listeners = new Set<() => void>();

function getServerSnapshotForLocale(locale: Locale): DemoStoreSnapshot {
  return locale === "en" ? SERVER_SNAPSHOT_EN : SERVER_SNAPSHOT_KM;
}

function isValidDemoWorkspaceState(value: unknown): value is DemoWorkspaceState {
  if (!value || typeof value !== "object") {
    return false;
  }
  const candidate = value as Partial<DemoWorkspaceState>;
  return (
    candidate.version === 1 &&
    Boolean(candidate.workspace && typeof candidate.workspace.id === "string") &&
    Array.isArray(candidate.members) &&
    Array.isArray(candidate.boards) &&
    candidate.boards.length > 0 &&
    Boolean(candidate.commentsByTaskId && typeof candidate.commentsByTaskId === "object")
  );
}

/**
 * Loads and validates persisted demo workspace state from storage.
 * Returns null on missing, corrupt, or server-side environments.
 */
export function loadDemoWorkspaceState(
  storage?: Pick<Storage, "getItem">
): DemoWorkspaceState | null {
  const target = storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
  if (!target) {
    return null;
  }

  try {
    const raw = target.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    return isValidDemoWorkspaceState(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Persists demo workspace state to storage, ignoring quota or private-mode errors.
 */
export function saveDemoWorkspaceState(
  state: DemoWorkspaceState,
  storage?: Pick<Storage, "setItem">
): void {
  const target = storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
  if (!target) {
    return;
  }

  try {
    target.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}

/**
 * Removes persisted demo workspace state from storage.
 */
export function clearDemoWorkspaceState(storage?: Pick<Storage, "removeItem">): void {
  const target = storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
  if (!target) {
    return;
  }

  try {
    target.removeItem(DEMO_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

function ensureClientSnapshot(locale: Locale = DEFAULT_LOCALE): DemoStoreSnapshot {
  if (!clientSnapshot) {
    const loaded = loadDemoWorkspaceState();
    clientSnapshot = loaded ? { state: loaded, revision: 1 } : getServerSnapshotForLocale(locale);
  } else if (clientSnapshot.revision === 0) {
    // No persisted user edits yet: follow the active locale snapshot cleanly.
    const expected = getServerSnapshotForLocale(locale);
    if (clientSnapshot !== expected) {
      clientSnapshot = expected;
    }
  }
  return clientSnapshot;
}

/**
 * Stable server snapshot for useSyncExternalStore SSR hydration.
 */
export function getDemoServerSnapshot(locale: Locale = DEFAULT_LOCALE): DemoStoreSnapshot {
  return getServerSnapshotForLocale(locale);
}

/**
 * Cached client snapshot for useSyncExternalStore.
 */
export function getDemoClientSnapshot(locale: Locale = DEFAULT_LOCALE): DemoStoreSnapshot {
  return ensureClientSnapshot(locale);
}

/**
 * Subscribes a React component to demo store updates.
 */
export function subscribeDemoStore(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Returns the current demo workspace state.
 */
export function getCurrentDemoState(locale: Locale = DEFAULT_LOCALE): DemoWorkspaceState {
  return ensureClientSnapshot(locale).state;
}

/**
 * Applies an immutable state update, persists to localStorage, and notifies subscribers
 * without bumping the board remount revision.
 */
export function updateDemoState(
  updater: (prev: DemoWorkspaceState) => DemoWorkspaceState
): DemoWorkspaceState {
  const current = ensureClientSnapshot();
  const nextState = updater(current.state);
  clientSnapshot = {
    state: nextState,
    revision: Math.max(1, current.revision),
  };
  saveDemoWorkspaceState(nextState);
  notifyListeners();
  return nextState;
}

/**
 * Resets the demo workspace to its seeded initial state and bumps the remount revision.
 */
export function resetDemoStore(locale: Locale = DEFAULT_LOCALE): DemoWorkspaceState {
  const current = ensureClientSnapshot(locale);
  clearDemoWorkspaceState();
  const freshState = createDemoWorkspaceState(locale);
  clientSnapshot = {
    state: freshState,
    revision: current.revision + 1,
  };
  notifyListeners();
  return freshState;
}

/**
 * Resets the module-level snapshot cache for deterministic unit tests.
 */
export function resetDemoStoreForTests(): void {
  clientSnapshot = null;
}
