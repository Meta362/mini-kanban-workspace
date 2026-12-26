import { describe, expect, it } from "vitest";
import {
  createColumnSchema,
  createCommentSchema,
  createTaskSchema,
  deleteColumnSchema,
  deleteCommentSchema,
  deleteTaskSchema,
  listCommentsSchema,
  moveTaskSchema,
  renameColumnSchema,
  reorderColumnSchema,
  updateCommentSchema,
  updateTaskSchema,
} from "@/lib/kanban/schemas";

const VALID_UUID_1 = "11111111-1111-4111-8111-111111111111";
const VALID_UUID_2 = "22222222-2222-4222-8222-222222222222";
const VALID_UUID_3 = "33333333-3333-4333-8333-333333333333";

describe("kanban zod schemas", () => {
  it("validates createColumnSchema and trims whitespace", () => {
    const valid = createColumnSchema.safeParse({
      workspaceId: VALID_UUID_1,
      boardId: VALID_UUID_2,
      name: "  In Progress  ",
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.name).toBe("In Progress");
    }

    expect(
      createColumnSchema.safeParse({
        workspaceId: VALID_UUID_1,
        boardId: VALID_UUID_2,
        name: "   ",
      }).success
    ).toBe(false);

    expect(
      createColumnSchema.safeParse({
        workspaceId: "not-a-uuid",
        boardId: VALID_UUID_2,
        name: "Todo",
      }).success
    ).toBe(false);
  });

  it("validates renameColumnSchema, deleteColumnSchema, and reorderColumnSchema", () => {
    expect(
      renameColumnSchema.safeParse({
        workspaceId: VALID_UUID_1,
        boardId: VALID_UUID_2,
        columnId: VALID_UUID_3,
        name: "Done",
      }).success
    ).toBe(true);

    expect(
      deleteColumnSchema.safeParse({
        workspaceId: VALID_UUID_1,
        boardId: VALID_UUID_2,
        columnId: VALID_UUID_3,
      }).success
    ).toBe(true);

    expect(
      reorderColumnSchema.safeParse({
        workspaceId: VALID_UUID_1,
        boardId: VALID_UUID_2,
        columnId: VALID_UUID_3,
        position: "a0",
      }).success
    ).toBe(true);

    expect(
      reorderColumnSchema.safeParse({
        workspaceId: VALID_UUID_1,
        boardId: VALID_UUID_2,
        columnId: VALID_UUID_3,
        position: "",
      }).success
    ).toBe(false);
  });

  it("validates createTaskSchema with default priority and rejects invalid inputs", () => {
    const parsed = createTaskSchema.safeParse({
      workspaceId: VALID_UUID_1,
      boardId: VALID_UUID_2,
      columnId: VALID_UUID_3,
      title: "  Implement drag and drop  ",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.title).toBe("Implement drag and drop");
      expect(parsed.data.priority).toBe("medium");
    }

    expect(
      createTaskSchema.safeParse({
        workspaceId: VALID_UUID_1,
        boardId: VALID_UUID_2,
        columnId: VALID_UUID_3,
        title: "Urgent task",
        priority: "critical",
      }).success
    ).toBe(false);
  });

  it("validates moveTaskSchema and deleteTaskSchema", () => {
    expect(
      moveTaskSchema.safeParse({
        workspaceId: VALID_UUID_1,
        boardId: VALID_UUID_2,
        taskId: VALID_UUID_3,
        targetColumnId: VALID_UUID_1,
        position: "a0V",
      }).success
    ).toBe(true);

    expect(
      moveTaskSchema.safeParse({
        workspaceId: VALID_UUID_1,
        boardId: VALID_UUID_2,
        taskId: VALID_UUID_3,
        targetColumnId: "bad-id",
        position: "a0V",
      }).success
    ).toBe(false);

    expect(
      deleteTaskSchema.safeParse({
        workspaceId: VALID_UUID_1,
        boardId: VALID_UUID_2,
        taskId: VALID_UUID_3,
      }).success
    ).toBe(true);
  });

  it("validates updateTaskSchema with optional description, assignee, and dueDate", () => {
    const valid = updateTaskSchema.safeParse({
      workspaceId: VALID_UUID_1,
      boardId: VALID_UUID_2,
      taskId: VALID_UUID_3,
      columnId: VALID_UUID_1,
      title: "  Refine task drawer  ",
      description: "   ",
      priority: "high",
      assigneeId: null,
      dueDate: "2026-12-31",
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.title).toBe("Refine task drawer");
      expect(valid.data.description).toBeNull();
      expect(valid.data.dueDate).toBe("2026-12-31");
    }

    expect(
      updateTaskSchema.safeParse({
        workspaceId: VALID_UUID_1,
        boardId: VALID_UUID_2,
        taskId: VALID_UUID_3,
        columnId: VALID_UUID_1,
        title: "Invalid date",
        priority: "medium",
        dueDate: "not-a-date",
      }).success
    ).toBe(false);
  });

  it("validates comment schemas (list, create, update, delete)", () => {
    expect(
      listCommentsSchema.safeParse({
        workspaceId: VALID_UUID_1,
        boardId: VALID_UUID_2,
        taskId: VALID_UUID_3,
      }).success
    ).toBe(true);

    const created = createCommentSchema.safeParse({
      workspaceId: VALID_UUID_1,
      boardId: VALID_UUID_2,
      taskId: VALID_UUID_3,
      body: "  Looks good!  ",
    });
    expect(created.success).toBe(true);
    if (created.success) {
      expect(created.data.body).toBe("Looks good!");
    }

    expect(
      createCommentSchema.safeParse({
        workspaceId: VALID_UUID_1,
        boardId: VALID_UUID_2,
        taskId: VALID_UUID_3,
        body: "   ",
      }).success
    ).toBe(false);

    expect(
      updateCommentSchema.safeParse({
        workspaceId: VALID_UUID_1,
        boardId: VALID_UUID_2,
        taskId: VALID_UUID_3,
        commentId: VALID_UUID_1,
        body: "Updated comment",
      }).success
    ).toBe(true);

    expect(
      deleteCommentSchema.safeParse({
        workspaceId: VALID_UUID_1,
        boardId: VALID_UUID_2,
        taskId: VALID_UUID_3,
        commentId: VALID_UUID_1,
      }).success
    ).toBe(true);
  });
});
