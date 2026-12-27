import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  DEMO_MEMBERS,
  DEMO_WORKSPACE_ID,
  DEMO_WORKSPACE_SLUG,
  buildDatabaseSeedPayload,
  createDemoWorkspaceState,
  parseSeedCliArgs,
  resolveSeedEnvConfig,
} from "@/lib/demo/seed-data";
import { comparePositions } from "@/lib/kanban/ordering";

const uuidSchema = z.uuid();

describe("demo seed data", () => {
  it("produces valid RFC 4122 UUIDs, all 4 RBAC roles, and all 4 task priorities", () => {
    const state = createDemoWorkspaceState();

    expect(uuidSchema.safeParse(state.workspace.id).success).toBe(true);
    expect(state.workspace.id).toBe(DEMO_WORKSPACE_ID);
    expect(state.workspace.slug).toBe(DEMO_WORKSPACE_SLUG);

    const roles = new Set(state.members.map((m) => m.role));
    expect(roles).toEqual(new Set(["owner", "admin", "member", "viewer"]));
    for (const member of DEMO_MEMBERS) {
      expect(uuidSchema.safeParse(member.userId).success).toBe(true);
    }

    expect(state.boards.length).toBe(2);
    const allColumns = state.boards.flatMap((b) => b.columns);
    const allTasks = allColumns.flatMap((c) => c.tasks);
    expect(allColumns.length).toBe(7);
    expect(allTasks.length).toBe(11);

    const priorities = new Set(allTasks.map((t) => t.priority));
    expect(priorities).toEqual(new Set(["low", "medium", "high", "urgent"]));
    expect(allTasks.some((t) => t.assigneeId === null)).toBe(true);
    expect(allTasks.some((t) => t.assigneeId !== null)).toBe(true);
    expect(Object.keys(state.commentsByTaskId).length).toBeGreaterThanOrEqual(4);
  });

  it("maintains strict ascending ASCII fractional-indexing order and referential integrity in km and en", () => {
    for (const locale of ["km", "en"] as const) {
      const state = createDemoWorkspaceState(locale);
      const memberIds = new Set(state.members.map((m) => m.userId));
      const taskIds = new Set<string>();

      for (const board of state.boards) {
        expect(uuidSchema.safeParse(board.id).success).toBe(true);
        expect(board.workspaceId).toBe(state.workspace.id);

        for (let i = 1; i < board.columns.length; i++) {
          expect(
            comparePositions(board.columns[i - 1].position, board.columns[i].position)
          ).toBeLessThan(0);
        }

        for (const col of board.columns) {
          expect(uuidSchema.safeParse(col.id).success).toBe(true);
          expect(col.boardId).toBe(board.id);

          for (let i = 1; i < col.tasks.length; i++) {
            expect(comparePositions(col.tasks[i - 1].position, col.tasks[i].position)).toBeLessThan(
              0
            );
          }

          for (const task of col.tasks) {
            expect(uuidSchema.safeParse(task.id).success).toBe(true);
            expect(task.boardId).toBe(board.id);
            expect(task.columnId).toBe(col.id);
            if (task.assigneeId !== null) {
              expect(memberIds.has(task.assigneeId)).toBe(true);
            }
            taskIds.add(task.id);
          }
        }
      }

      for (const [taskId, taskComments] of Object.entries(state.commentsByTaskId)) {
        expect(taskIds.has(taskId)).toBe(true);
        for (const comment of taskComments) {
          expect(uuidSchema.safeParse(comment.id).success).toBe(true);
          expect(comment.taskId).toBe(taskId);
        }
      }
    }
  });

  it("builds database seed payload with explicit ownerUserId and rejects invalid UUIDs", () => {
    const ownerId = "90000000-0000-4000-8000-000000000001";
    const payload = buildDatabaseSeedPayload(ownerId);

    expect(payload.workspace.createdBy).toBe(ownerId);
    expect(payload.member.userId).toBe(ownerId);
    expect(payload.member.role).toBe("owner");
    expect(payload.boards.length).toBe(2);
    expect(payload.columns.length).toBe(7);
    expect(payload.tasks.length).toBe(11);
    expect(payload.comments.length).toBe(6);

    for (const task of payload.tasks) {
      expect(task.createdBy).toBe(ownerId);
      expect(task.assigneeId === null || task.assigneeId === ownerId).toBe(true);
    }

    expect(() => buildDatabaseSeedPayload("not-a-uuid")).toThrow();
  });

  it("parses seed CLI args and optional env config", () => {
    expect(parseSeedCliArgs(["--help"])).toEqual({
      help: true,
      reset: false,
      ownerUserId: undefined,
    });

    const ownerId = "90000000-0000-4000-8000-000000000001";
    expect(parseSeedCliArgs(["--reset", `--owner=${ownerId}`])).toEqual({
      help: false,
      reset: true,
      ownerUserId: ownerId,
    });

    expect(() => parseSeedCliArgs(["--owner=bad-id"])).toThrow();

    expect(
      resolveSeedEnvConfig({
        SEED_OWNER_USER_ID: ownerId,
        SEED_OWNER_EMAIL: "owner@example.com",
      })
    ).toEqual({
      ownerUserId: ownerId,
      ownerEmail: "owner@example.com",
    });
  });
});
