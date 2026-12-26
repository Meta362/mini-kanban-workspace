export type BoardShortcutAction = "create-task" | "focus-search" | "escape" | null;

/**
 * Returns true if the event target is an editable form control or contentEditable element.
 */
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== "object") {
    return false;
  }
  const el = target as { tagName?: unknown; isContentEditable?: unknown };
  if (el.isContentEditable === true) {
    return true;
  }
  if (typeof el.tagName !== "string") {
    return false;
  }
  const tag = el.tagName.toUpperCase();
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

/**
 * Resolves a keyboard event into a board shortcut action (`C`, `/`, `Esc`).
 */
export function resolveBoardShortcut(
  event: {
    key: string;
    metaKey: boolean;
    ctrlKey: boolean;
    altKey: boolean;
  },
  isEditable: boolean
): BoardShortcutAction {
  if (event.metaKey || event.ctrlKey || event.altKey) {
    return null;
  }
  if (event.key === "Escape") {
    return "escape";
  }
  if (isEditable) {
    return null;
  }
  if (event.key === "c" || event.key === "C") {
    return "create-task";
  }
  if (event.key === "/") {
    return "focus-search";
  }
  return null;
}
