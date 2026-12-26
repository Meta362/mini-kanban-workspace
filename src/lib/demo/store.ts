import { createDemoWorkspaceState, type DemoWorkspaceState } from "@/lib/demo/seed-data";

export const DEMO_STORAGE_KEY = "mini-kanban-demo-v1";

export interface DemoStoreSnapshot {
  state: DemoWorkspaceState;
  revision: number;
}

const SERVER_SNAPSHOT: DemoStoreSnapshot = {
  state: createDemoWorkspaceState(),
  revision: 0,
};

let clientSnapshot: DemoStoreSnapshot | null = null;
const listeners = new Set<() => void>();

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

function ensureClientSnapshot(): DemoStoreSnapshot {
  if (!clientSnapshot) {
    const loaded = loadDemoWorkspaceState();
    clientSnapshot = loaded ? { state: loaded, revision: 1 } : SERVER_SNAPSHOT;
  }
  return clientSnapshot;
}

/**
 * Stable server snapshot for useSyncExternalStore SSR hydration.
 */
export function getDemoServerSnapshot(): DemoStoreSnapshot {
  return SERVER_SNAPSHOT;
}

/**
 * Cached client snapshot for useSyncExternalStore.
 */
export function getDemoClientSnapshot(): DemoStoreSnapshot {
  return ensureClientSnapshot();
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
export function getCurrentDemoState(): DemoWorkspaceState {
  return ensureClientSnapshot().state;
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
    revision: current.revision,
  };
  saveDemoWorkspaceState(nextState);
  notifyListeners();
  return nextState;
}

/**
 * Resets the demo workspace to its seeded initial state and bumps the remount revision.
 */
export function resetDemoStore(): DemoWorkspaceState {
  const current = ensureClientSnapshot();
  clearDemoWorkspaceState();
  const freshState = createDemoWorkspaceState();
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
