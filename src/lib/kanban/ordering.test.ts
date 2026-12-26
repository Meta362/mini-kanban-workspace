import { describe, expect, it } from "vitest";
import {
  comparePositions,
  computeColumnMove,
  computeTaskMove,
  getNextPosition,
  getPositionBetween,
  sortByPosition,
} from "@/lib/kanban/ordering";
import type { BoardColumnData, BoardTaskItem } from "@/lib/kanban/types";

function makeTask(id: string, columnId: string, position: string): BoardTaskItem {
  return {
    id,
    boardId: "board-1",
    columnId,
    title: `Task ${id}`,
    description: null,
    priority: "medium",
    position,
    assigneeId: null,
    dueDate: null,
  };
}

function makeBoard(): BoardColumnData[] {
  const p1 = getNextPosition([]);
  const p2 = getNextPosition([p1]);
  const p3 = getNextPosition([p1, p2]);

  const t1 = getNextPosition([]);
  const t2 = getNextPosition([t1]);
  const t3 = getNextPosition([t1, t2]);

  return [
    {
      id: "col-1",
      boardId: "board-1",
      name: "Todo",
      position: p1,
      tasks: [
        makeTask("t-1", "col-1", t1),
        makeTask("t-2", "col-1", t2),
        makeTask("t-3", "col-1", t3),
      ],
    },
    {
      id: "col-2",
      boardId: "board-1",
      name: "In Progress",
      position: p2,
      tasks: [makeTask("t-4", "col-2", t1)],
    },
    {
      id: "col-3",
      boardId: "board-1",
      name: "Done",
      position: p3,
      tasks: [],
    },
  ];
}

describe("kanban fractional-indexing ordering", () => {
  it("compares positions using strict ASCII order", () => {
    expect(comparePositions("Z", "a")).toBeLessThan(0);
    expect(comparePositions("a0", "a1")).toBeLessThan(0);
    expect(comparePositions("a1", "a0")).toBeGreaterThan(0);
    expect(comparePositions("a0", "a0")).toBe(0);
  });

  it("generates strictly ascending keys across 20 sequential appends", () => {
    const positions: string[] = [];
    for (let i = 0; i < 20; i += 1) {
      positions.push(getNextPosition(positions));
    }

    for (let i = 1; i < positions.length; i += 1) {
      expect(comparePositions(positions[i - 1], positions[i])).toBeLessThan(0);
    }
  });

  it("generates midpoint keys at start, middle, end, and repeated insertions", () => {
    const first = getPositionBetween(null, null);
    const before = getPositionBetween(null, first);
    const after = getPositionBetween(first, null);

    expect(comparePositions(before, first)).toBeLessThan(0);
    expect(comparePositions(first, after)).toBeLessThan(0);

    let left = first;
    for (let i = 0; i < 10; i += 1) {
      const mid = getPositionBetween(left, after);
      expect(comparePositions(left, mid)).toBeLessThan(0);
      expect(comparePositions(mid, after)).toBeLessThan(0);
      left = mid;
    }
  });

  it("sorts items deterministically by position and falls back to id", () => {
    const items = [
      { id: "b", position: "a1" },
      { id: "c", position: "a0" },
      { id: "a", position: "a0" },
    ];
    expect(sortByPosition(items).map((item) => item.id)).toEqual(["a", "c", "b"]);
  });

  it("moves a task within the same column and preserves immutability", () => {
    const board = makeBoard();
    const originalSnapshot = structuredClone(board);

    const movedDown = computeTaskMove(board, "t-1", "col-1", 2);
    expect(movedDown).not.toBeNull();
    expect(movedDown?.nextColumns[0].tasks.map((t) => t.id)).toEqual(["t-2", "t-3", "t-1"]);
    expect(
      comparePositions(
        movedDown!.nextColumns[0].tasks[1].position,
        movedDown!.nextColumns[0].tasks[2].position
      )
    ).toBeLessThan(0);

    const movedUp = computeTaskMove(board, "t-3", "col-1", 0);
    expect(movedUp).not.toBeNull();
    expect(movedUp?.nextColumns[0].tasks.map((t) => t.id)).toEqual(["t-3", "t-1", "t-2"]);
    expect(
      comparePositions(
        movedUp!.nextColumns[0].tasks[0].position,
        movedUp!.nextColumns[0].tasks[1].position
      )
    ).toBeLessThan(0);

    expect(board).toEqual(originalSnapshot);
  });

  it("moves a task across columns including empty columns", () => {
    const board = makeBoard();

    const toNonEmpty = computeTaskMove(board, "t-2", "col-2", 0);
    expect(toNonEmpty).not.toBeNull();
    expect(toNonEmpty?.movedTask.columnId).toBe("col-2");
    expect(toNonEmpty?.nextColumns[0].tasks.map((t) => t.id)).toEqual(["t-1", "t-3"]);
    expect(toNonEmpty?.nextColumns[1].tasks.map((t) => t.id)).toEqual(["t-2", "t-4"]);
    expect(
      comparePositions(
        toNonEmpty!.nextColumns[1].tasks[0].position,
        toNonEmpty!.nextColumns[1].tasks[1].position
      )
    ).toBeLessThan(0);

    const toEmpty = computeTaskMove(board, "t-1", "col-3", 0);
    expect(toEmpty).not.toBeNull();
    expect(toEmpty?.nextColumns[2].tasks.map((t) => t.id)).toEqual(["t-1"]);
    expect(toEmpty?.nextColumns[2].tasks[0].columnId).toBe("col-3");
  });

  it("returns null for no-op task moves or unknown IDs", () => {
    const board = makeBoard();
    expect(computeTaskMove(board, "t-2", "col-1", 1)).toBeNull();
    expect(computeTaskMove(board, "missing", "col-1", 0)).toBeNull();
    expect(computeTaskMove(board, "t-1", "missing-col", 0)).toBeNull();
  });

  it("reorders columns immutably and returns null on no-op or missing column", () => {
    const board = makeBoard();
    const originalSnapshot = structuredClone(board);

    const movedRight = computeColumnMove(board, "col-1", 2);
    expect(movedRight).not.toBeNull();
    expect(movedRight?.nextColumns.map((c) => c.id)).toEqual(["col-2", "col-3", "col-1"]);
    expect(
      comparePositions(movedRight!.nextColumns[1].position, movedRight!.nextColumns[2].position)
    ).toBeLessThan(0);

    const movedLeft = computeColumnMove(board, "col-3", 0);
    expect(movedLeft).not.toBeNull();
    expect(movedLeft?.nextColumns.map((c) => c.id)).toEqual(["col-3", "col-1", "col-2"]);

    expect(computeColumnMove(board, "col-2", 1)).toBeNull();
    expect(computeColumnMove(board, "missing-col", 0)).toBeNull();
    expect(board).toEqual(originalSnapshot);
  });

  it("handles duplicate and inverted position bounds without throwing", () => {
    const dupKey = getPositionBetween("a0", "a0");
    expect(dupKey.length).toBeGreaterThan(0);
    expect(comparePositions("a0", dupKey)).toBeLessThan(0);

    const invertedKey = getPositionBetween("a1", "a0");
    expect(comparePositions("a0", invertedKey)).toBeLessThan(0);
    expect(comparePositions(invertedKey, "a1")).toBeLessThan(0);

    const boardWithDupTasks: BoardColumnData[] = [
      {
        id: "col-1",
        boardId: "board-1",
        name: "Todo",
        position: "a0",
        tasks: [
          makeTask("t-1", "col-1", "a0"),
          makeTask("t-2", "col-1", "a0"),
          makeTask("t-3", "col-1", "a05"),
        ],
      },
      {
        id: "col-2",
        boardId: "board-1",
        name: "Done",
        position: "a0",
        tasks: [makeTask("t-4", "col-2", "a0")],
      },
      {
        id: "col-3",
        boardId: "board-1",
        name: "Archived",
        position: "a05",
        tasks: [],
      },
    ];

    const movedTask = computeTaskMove(boardWithDupTasks, "t-4", "col-1", 1);
    expect(movedTask).not.toBeNull();
    expect(comparePositions("a0", movedTask!.movedTask.position)).toBeLessThan(0);
    expect(comparePositions(movedTask!.movedTask.position, "a05")).toBeLessThan(0);

    const movedCol = computeColumnMove(boardWithDupTasks, "col-3", 1);
    expect(movedCol).not.toBeNull();
    expect(comparePositions("a0", movedCol!.movedColumn.position)).toBeLessThan(0);
  });
});
