import { getTableConfig } from "drizzle-orm/pg-core";
import { describe, expect, it } from "vitest";
import { getPostgresPoolConfig } from "./index";
import { boards, columns, comments, tasks, workspaceMembers, workspaces } from "./schema";

describe("Drizzle database schema", () => {
  it("defines all 6 Kanban tables with expected columns", () => {
    const workspaceCfg = getTableConfig(workspaces);
    expect(workspaceCfg.name).toBe("workspaces");
    expect(workspaceCfg.columns.map((c) => c.name)).toEqual([
      "id",
      "name",
      "slug",
      "created_by",
      "created_at",
    ]);

    const memberCfg = getTableConfig(workspaceMembers);
    expect(memberCfg.name).toBe("workspace_members");
    expect(memberCfg.columns.map((c) => c.name)).toEqual([
      "workspace_id",
      "user_id",
      "role",
      "joined_at",
    ]);
    expect(memberCfg.primaryKeys).toHaveLength(1);
    expect(memberCfg.primaryKeys[0]?.columns.map((c) => c.name)).toEqual([
      "workspace_id",
      "user_id",
    ]);

    const boardCfg = getTableConfig(boards);
    expect(boardCfg.name).toBe("boards");
    expect(boardCfg.columns.map((c) => c.name)).toEqual([
      "id",
      "workspace_id",
      "title",
      "created_at",
    ]);

    const columnCfg = getTableConfig(columns);
    expect(columnCfg.name).toBe("columns");
    expect(columnCfg.columns.map((c) => c.name)).toEqual(["id", "board_id", "name", "position"]);

    const taskCfg = getTableConfig(tasks);
    expect(taskCfg.name).toBe("tasks");
    expect(taskCfg.columns.map((c) => c.name)).toEqual([
      "id",
      "board_id",
      "column_id",
      "title",
      "description",
      "priority",
      "position",
      "assignee_id",
      "due_date",
      "created_by",
      "created_at",
      "updated_at",
    ]);

    const commentCfg = getTableConfig(comments);
    expect(commentCfg.name).toBe("comments");
    expect(commentCfg.columns.map((c) => c.name)).toEqual([
      "id",
      "task_id",
      "author_id",
      "body",
      "created_at",
    ]);
  });

  it("defines the required performance indexes on tasks and comments", () => {
    const taskCfg = getTableConfig(tasks);
    const taskIndexNames = taskCfg.indexes.map((idx) => idx.config.name);
    expect(taskIndexNames).toContain("tasks_board_column_position_idx");
    expect(taskIndexNames).toContain("tasks_board_priority_assignee_idx");

    const commentCfg = getTableConfig(comments);
    const commentIndexNames = commentCfg.indexes.map((idx) => idx.config.name);
    expect(commentIndexNames).toContain("comments_task_created_at_idx");
  });
});

describe("getPostgresPoolConfig", () => {
  it("uses a bounded prepared-free pool of 5 in production for Supabase Transaction Pooler", () => {
    expect(getPostgresPoolConfig("production")).toEqual({
      prepare: false,
      max: 5,
      idle_timeout: 20,
      connect_timeout: 10,
    });
  });

  it("allows a small bounded pool in development and test environments", () => {
    expect(getPostgresPoolConfig("development")).toEqual({
      prepare: false,
      max: 5,
      idle_timeout: 20,
      connect_timeout: 10,
    });
    expect(getPostgresPoolConfig("test")).toEqual({
      prepare: false,
      max: 5,
      idle_timeout: 20,
      connect_timeout: 10,
    });
  });
});
