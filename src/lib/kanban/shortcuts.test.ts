import { describe, expect, it } from "vitest";
import { isEditableTarget, resolveBoardShortcut } from "@/lib/kanban/shortcuts";

describe("board keyboard shortcuts", () => {
  it("detects editable targets", () => {
    expect(isEditableTarget(null)).toBe(false);
    expect(
      isEditableTarget({ tagName: "DIV", isContentEditable: false } as unknown as EventTarget)
    ).toBe(false);
    expect(isEditableTarget({ tagName: "input" } as unknown as EventTarget)).toBe(true);
    expect(isEditableTarget({ tagName: "TEXTAREA" } as unknown as EventTarget)).toBe(true);
    expect(isEditableTarget({ tagName: "SELECT" } as unknown as EventTarget)).toBe(true);
    expect(
      isEditableTarget({ tagName: "DIV", isContentEditable: true } as unknown as EventTarget)
    ).toBe(true);
  });

  it("resolves C, /, and Escape shortcuts and ignores modifiers", () => {
    expect(
      resolveBoardShortcut({ key: "c", metaKey: false, ctrlKey: false, altKey: false }, false)
    ).toBe("create-task");
    expect(
      resolveBoardShortcut({ key: "C", metaKey: false, ctrlKey: false, altKey: false }, false)
    ).toBe("create-task");
    expect(
      resolveBoardShortcut({ key: "/", metaKey: false, ctrlKey: false, altKey: false }, false)
    ).toBe("focus-search");
    expect(
      resolveBoardShortcut({ key: "Escape", metaKey: false, ctrlKey: false, altKey: false }, false)
    ).toBe("escape");

    // Escape still fires inside editable inputs, while C and / do not
    expect(
      resolveBoardShortcut({ key: "Escape", metaKey: false, ctrlKey: false, altKey: false }, true)
    ).toBe("escape");
    expect(
      resolveBoardShortcut({ key: "c", metaKey: false, ctrlKey: false, altKey: false }, true)
    ).toBeNull();
    expect(
      resolveBoardShortcut({ key: "/", metaKey: false, ctrlKey: false, altKey: false }, true)
    ).toBeNull();

    // Modifier keys are ignored
    expect(
      resolveBoardShortcut({ key: "c", metaKey: true, ctrlKey: false, altKey: false }, false)
    ).toBeNull();
    expect(
      resolveBoardShortcut({ key: "/", metaKey: false, ctrlKey: true, altKey: false }, false)
    ).toBeNull();
  });
});
