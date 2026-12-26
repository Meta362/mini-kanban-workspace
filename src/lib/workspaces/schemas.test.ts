import { describe, expect, it } from "vitest";
import {
  createBoardSchema,
  createWorkspaceSchema,
  deleteBoardSchema,
  deleteWorkspaceSchema,
  inviteMemberSchema,
  removeMemberSchema,
  renameBoardSchema,
  slugifyWorkspaceName,
  updateMemberRoleSchema,
  updateWorkspaceSchema,
} from "./schemas";

const VALID_UUID = "11111111-1111-4111-8111-111111111111";
const VALID_UUID_2 = "22222222-2222-4222-8222-222222222222";

describe("slugifyWorkspaceName", () => {
  it("normalizes spaces, uppercase, and punctuation", () => {
    expect(slugifyWorkspaceName("  Acme Engineering Team! ")).toBe("acme-engineering-team");
    expect(slugifyWorkspaceName("My___Board---2026")).toBe("my-board-2026");
  });

  it("truncates to 48 characters without trailing hyphen", () => {
    const longName = "a".repeat(47) + "-extra-words";
    const slug = slugifyWorkspaceName(longName);
    expect(slug.length).toBeLessThanOrEqual(48);
    expect(slug.endsWith("-")).toBe(false);
  });

  it("returns empty string for symbol-only input", () => {
    expect(slugifyWorkspaceName("!!!")).toBe("");
  });
});

describe("workspace & board & member Zod schemas", () => {
  it("derives slug from name when slug is omitted", () => {
    const parsed = createWorkspaceSchema.safeParse({ name: "Core Platform" });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.slug).toBe("core-platform");
    }
  });

  it("fails createWorkspaceSchema when derived slug is too short", () => {
    const parsed = createWorkspaceSchema.safeParse({ name: "!!" });
    expect(parsed.success).toBe(false);
  });

  it("validates updateWorkspaceSchema and rejects invalid slug", () => {
    expect(
      updateWorkspaceSchema.safeParse({
        workspaceId: VALID_UUID,
        name: "Platform",
        slug: "platform-team",
      }).success
    ).toBe(true);

    expect(
      updateWorkspaceSchema.safeParse({
        workspaceId: VALID_UUID,
        name: "Platform",
        slug: "Invalid Slug!",
      }).success
    ).toBe(false);
  });

  it("validates deleteWorkspaceSchema", () => {
    expect(
      deleteWorkspaceSchema.safeParse({
        workspaceId: VALID_UUID,
        confirmName: "Platform",
      }).success
    ).toBe(true);
    expect(
      deleteWorkspaceSchema.safeParse({
        workspaceId: VALID_UUID,
        confirmName: "   ",
      }).success
    ).toBe(false);
  });

  it("validates board CRUD schemas", () => {
    expect(createBoardSchema.safeParse({ workspaceId: VALID_UUID, title: "Roadmap" }).success).toBe(
      true
    );
    expect(createBoardSchema.safeParse({ workspaceId: VALID_UUID, title: "  " }).success).toBe(
      false
    );

    expect(
      renameBoardSchema.safeParse({
        workspaceId: VALID_UUID,
        boardId: VALID_UUID_2,
        title: "Q1 Sprint",
      }).success
    ).toBe(true);

    expect(
      deleteBoardSchema.safeParse({
        workspaceId: "bad-id",
        boardId: VALID_UUID_2,
      }).success
    ).toBe(false);
  });

  it("validates member schemas and rejects owner role assignment", () => {
    const inviteOk = inviteMemberSchema.safeParse({
      workspaceId: VALID_UUID,
      email: "  Alice@Example.com ",
      role: "member",
    });
    expect(inviteOk.success).toBe(true);
    if (inviteOk.success) {
      expect(inviteOk.data.email).toBe("alice@example.com");
    }

    expect(
      inviteMemberSchema.safeParse({
        workspaceId: VALID_UUID,
        email: "alice@example.com",
        role: "owner",
      }).success
    ).toBe(false);

    expect(
      updateMemberRoleSchema.safeParse({
        workspaceId: VALID_UUID,
        targetUserId: VALID_UUID_2,
        role: "owner",
      }).success
    ).toBe(false);

    expect(
      updateMemberRoleSchema.safeParse({
        workspaceId: VALID_UUID,
        targetUserId: VALID_UUID_2,
        role: "admin",
      }).success
    ).toBe(true);

    expect(
      removeMemberSchema.safeParse({
        workspaceId: VALID_UUID,
        targetUserId: VALID_UUID_2,
      }).success
    ).toBe(true);
  });
});
