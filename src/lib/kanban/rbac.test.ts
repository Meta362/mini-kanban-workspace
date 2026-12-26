import { describe, expect, it } from "vitest";
import {
  authorizeColumnManage,
  authorizeCommentCreate,
  authorizeCommentDelete,
  authorizeCommentRead,
  authorizeCommentUpdate,
  authorizeTaskWrite,
} from "@/lib/kanban/rbac";

describe("kanban server-side RBAC & IDOR guards", () => {
  it("allows owner and admin to manage columns when workspace and board match", () => {
    expect(authorizeColumnManage("owner", "ws-1", "ws-1", "b-1", "b-1")).toEqual({ ok: true });
    expect(authorizeColumnManage("admin", "ws-1", "ws-1", "b-1", "b-1")).toEqual({ ok: true });
  });

  it("blocks member, viewer, and non-members from managing columns", () => {
    expect(authorizeColumnManage("member").ok).toBe(false);
    expect(authorizeColumnManage("viewer").ok).toBe(false);
    expect(authorizeColumnManage(null).ok).toBe(false);
  });

  it("blocks cross-workspace and cross-board IDOR on column actions", () => {
    expect(authorizeColumnManage("owner", "ws-other", "ws-1", "b-1", "b-1")).toEqual({
      ok: false,
      error: "Board does not belong to this workspace.",
    });
    expect(authorizeColumnManage("owner", "ws-1", "ws-1", "b-other", "b-1")).toEqual({
      ok: false,
      error: "Column does not belong to this board.",
    });
  });

  it("allows owner, admin, and member to write tasks when workspace and board match", () => {
    expect(authorizeTaskWrite("owner", "ws-1", "ws-1", "b-1", "b-1")).toEqual({ ok: true });
    expect(authorizeTaskWrite("admin", "ws-1", "ws-1", "b-1", "b-1")).toEqual({ ok: true });
    expect(authorizeTaskWrite("member", "ws-1", "ws-1", "b-1", "b-1")).toEqual({ ok: true });
  });

  it("blocks viewer and non-members from writing tasks", () => {
    expect(authorizeTaskWrite("viewer").ok).toBe(false);
    expect(authorizeTaskWrite(null).ok).toBe(false);
  });

  it("blocks cross-workspace and cross-board IDOR on task actions", () => {
    expect(authorizeTaskWrite("member", "ws-other", "ws-1", "b-1", "b-1")).toEqual({
      ok: false,
      error: "Board does not belong to this workspace.",
    });
    expect(authorizeTaskWrite("member", "ws-1", "ws-1", "b-other", "b-1")).toEqual({
      ok: false,
      error: "Item does not belong to this board.",
    });
  });

  it("enforces comment read, create, update, and delete RBAC & IDOR rules", () => {
    expect(authorizeCommentRead("viewer", "ws-1", "ws-1", "b-1", "b-1")).toEqual({ ok: true });
    expect(authorizeCommentRead(null).ok).toBe(false);
    expect(authorizeCommentRead("member", "ws-1", "ws-1", "b-other", "b-1").ok).toBe(false);

    expect(authorizeCommentCreate("member", "ws-1", "ws-1", "b-1", "b-1")).toEqual({ ok: true });
    expect(authorizeCommentCreate("viewer").ok).toBe(false);
    expect(authorizeCommentCreate("admin", "ws-other", "ws-1").ok).toBe(false);

    // Update: author only, non-viewer, matching task
    expect(authorizeCommentUpdate("member", "u-1", "u-1", "t-1", "t-1")).toEqual({ ok: true });
    expect(authorizeCommentUpdate("owner", "u-2", "u-1", "t-1", "t-1").ok).toBe(false);
    expect(authorizeCommentUpdate("viewer", "u-1", "u-1", "t-1", "t-1").ok).toBe(false);
    expect(authorizeCommentUpdate("member", "u-1", "u-1", "t-other", "t-1").ok).toBe(false);

    // Delete: author OR owner/admin, matching task
    expect(authorizeCommentDelete("member", "u-1", "u-1", "t-1", "t-1")).toEqual({ ok: true });
    expect(authorizeCommentDelete("member", "u-2", "u-1", "t-1", "t-1").ok).toBe(false);
    expect(authorizeCommentDelete("admin", "u-2", "u-1", "t-1", "t-1")).toEqual({ ok: true });
    expect(authorizeCommentDelete("owner", "u-2", "u-1", "t-1", "t-1")).toEqual({ ok: true });
    expect(authorizeCommentDelete("viewer", "u-1", "u-1", "t-1", "t-1").ok).toBe(false);
    expect(authorizeCommentDelete("owner", "u-2", "u-1", "t-other", "t-1").ok).toBe(false);
  });
});
