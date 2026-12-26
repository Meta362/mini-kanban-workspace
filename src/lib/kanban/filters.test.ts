import { describe, expect, it } from "vitest";
import {
  EMPTY_BOARD_FILTERS,
  filterBoardColumns,
  hasActiveBoardFilters,
  parseBoardFilters,
  serializeBoardFilters,
} from "@/lib/kanban/filters";
import type { BoardColumnData } from "@/lib/kanban/types";

const SAMPLE_COLUMNS: BoardColumnData[] = [
  {
    id: "col-todo",
    boardId: "board-1",
    name: "Todo",
    position: "a0",
    tasks: [
      {
        id: "task-1",
        boardId: "board-1",
        columnId: "col-todo",
        title: "Build auth flow",
        description: "Supabase SSR login and callback",
        priority: "urgent",
        position: "a0",
        assigneeId: "user-1",
        dueDate: null,
      },
      {
        id: "task-2",
        boardId: "board-1",
        columnId: "col-todo",
        title: "Write README",
        description: null,
        priority: "low",
        position: "a1",
        assigneeId: null,
        dueDate: null,
      },
    ],
  },
  {
    id: "col-done",
    boardId: "board-1",
    name: "Done",
    position: "a1",
    tasks: [
      {
        id: "task-3",
        boardId: "board-1",
        columnId: "col-done",
        title: "Setup Drizzle",
        description: "Schema and RLS policies",
        priority: "high",
        position: "a0",
        assigneeId: "user-2",
        dueDate: null,
      },
    ],
  },
];

describe("board URL filter helpers", () => {
  it("parses valid URLSearchParams and normalizes invalid priority", () => {
    const params = new URLSearchParams("q=auth&status=col-todo&priority=URGENT&assignee=user-1");
    expect(parseBoardFilters(params)).toEqual({
      q: "auth",
      status: "col-todo",
      priority: "urgent",
      assignee: "user-1",
    });

    const invalid = new URLSearchParams("priority=critical");
    expect(parseBoardFilters(invalid)).toEqual({
      q: "",
      status: "",
      priority: "",
      assignee: "",
    });
  });

  it("serializes only non-empty filter keys", () => {
    expect(serializeBoardFilters(EMPTY_BOARD_FILTERS).toString()).toBe("");
    const serialized = serializeBoardFilters({
      q: "  login  ",
      status: "col-todo",
      priority: "high",
      assignee: "unassigned",
    });
    expect(serialized.toString()).toBe("q=login&status=col-todo&priority=high&assignee=unassigned");
  });

  it("detects active filters accurately", () => {
    expect(hasActiveBoardFilters(EMPTY_BOARD_FILTERS)).toBe(false);
    expect(hasActiveBoardFilters({ ...EMPTY_BOARD_FILTERS, q: "   " })).toBe(false);
    expect(hasActiveBoardFilters({ ...EMPTY_BOARD_FILTERS, priority: "low" })).toBe(true);
    expect(hasActiveBoardFilters({ ...EMPTY_BOARD_FILTERS, assignee: "unassigned" })).toBe(true);
  });

  it("filters columns by status, priority, assignee, and search query (title + description)", () => {
    const byStatus = filterBoardColumns(SAMPLE_COLUMNS, {
      ...EMPTY_BOARD_FILTERS,
      status: "col-done",
    });
    expect(byStatus.map((c) => c.id)).toEqual(["col-done"]);

    const byUnassigned = filterBoardColumns(SAMPLE_COLUMNS, {
      ...EMPTY_BOARD_FILTERS,
      assignee: "unassigned",
    });
    expect(byUnassigned[0]?.tasks.map((t) => t.id)).toEqual(["task-2"]);
    expect(byUnassigned[1]?.tasks).toEqual([]);

    const byDesc = filterBoardColumns(SAMPLE_COLUMNS, {
      ...EMPTY_BOARD_FILTERS,
      q: "rls policies",
    });
    expect(byDesc[0]?.tasks).toEqual([]);
    expect(byDesc[1]?.tasks.map((t) => t.id)).toEqual(["task-3"]);

    const combined = filterBoardColumns(SAMPLE_COLUMNS, {
      q: "supabase",
      status: "col-todo",
      priority: "urgent",
      assignee: "user-1",
    });
    expect(combined).toHaveLength(1);
    expect(combined[0]?.tasks.map((t) => t.id)).toEqual(["task-1"]);
  });
});
