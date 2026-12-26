import { describe, expect, it } from "vitest";
import {
  authorizeBoardManage,
  authorizeMemberInvite,
  authorizeMemberRemove,
  authorizeMemberRoleChange,
  authorizeWorkspaceDelete,
  authorizeWorkspaceUpdate,
} from "./rbac";

const OWNER_ID = "11111111-1111-4111-8111-111111111111";
const ADMIN_ID = "22222222-2222-4222-8222-222222222222";
const MEMBER_ID = "33333333-3333-4333-8333-333333333333";
const WS_A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const WS_B = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

describe("server-side workspace RBAC & IDOR authorization", () => {
  it("blocks non-members from all workspace, board, and member mutations", () => {
    expect(authorizeWorkspaceUpdate(null).ok).toBe(false);
    expect(authorizeWorkspaceDelete(null, "Acme", "Acme").ok).toBe(false);
    expect(authorizeBoardManage(null).ok).toBe(false);
    expect(authorizeMemberInvite(null, "member").ok).toBe(false);
    expect(authorizeMemberRoleChange(null, OWNER_ID, MEMBER_ID, "member", "viewer").ok).toBe(false);
    expect(authorizeMemberRemove(null, OWNER_ID, MEMBER_ID, "member").ok).toBe(false);
  });

  it("enforces workspace update and delete rules", () => {
    expect(authorizeWorkspaceUpdate("owner").ok).toBe(true);
    expect(authorizeWorkspaceUpdate("admin").ok).toBe(true);
    expect(authorizeWorkspaceUpdate("member").ok).toBe(false);
    expect(authorizeWorkspaceUpdate("viewer").ok).toBe(false);

    expect(authorizeWorkspaceDelete("owner", "Acme", "Acme").ok).toBe(true);
    expect(authorizeWorkspaceDelete("owner", "Acme", "Wrong").ok).toBe(false);
    expect(authorizeWorkspaceDelete("admin", "Acme", "Acme").ok).toBe(false);
  });

  it("enforces board management and cross-workspace IDOR check", () => {
    expect(authorizeBoardManage("owner", WS_A, WS_A).ok).toBe(true);
    expect(authorizeBoardManage("admin", WS_A, WS_A).ok).toBe(true);
    expect(authorizeBoardManage("member", WS_A, WS_A).ok).toBe(false);
    expect(authorizeBoardManage("viewer", WS_A, WS_A).ok).toBe(false);
    expect(authorizeBoardManage("owner", WS_B, WS_A).ok).toBe(false);
  });

  it("enforces invite hierarchy", () => {
    expect(authorizeMemberInvite("owner", "admin").ok).toBe(true);
    expect(authorizeMemberInvite("owner", "owner").ok).toBe(false);
    expect(authorizeMemberInvite("admin", "member").ok).toBe(true);
    expect(authorizeMemberInvite("admin", "admin").ok).toBe(false);
    expect(authorizeMemberInvite("member", "viewer").ok).toBe(false);
  });

  it("enforces member role change rules and blocks self-modification", () => {
    expect(authorizeMemberRoleChange("owner", OWNER_ID, MEMBER_ID, "member", "admin").ok).toBe(
      true
    );
    expect(authorizeMemberRoleChange("owner", OWNER_ID, OWNER_ID, "owner", "admin").ok).toBe(false);
    expect(authorizeMemberRoleChange("owner", OWNER_ID, MEMBER_ID, null, "admin").ok).toBe(false);
    expect(authorizeMemberRoleChange("admin", ADMIN_ID, MEMBER_ID, "member", "admin").ok).toBe(
      false
    );
    expect(authorizeMemberRoleChange("admin", ADMIN_ID, OWNER_ID, "admin", "member").ok).toBe(
      false
    );
    expect(authorizeMemberRoleChange("admin", ADMIN_ID, MEMBER_ID, "member", "viewer").ok).toBe(
      true
    );
  });

  it("enforces member removal and self-leave rules", () => {
    expect(authorizeMemberRemove("owner", OWNER_ID, OWNER_ID, "owner").ok).toBe(false);
    expect(authorizeMemberRemove("admin", ADMIN_ID, ADMIN_ID, "admin").ok).toBe(true);
    expect(authorizeMemberRemove("member", MEMBER_ID, MEMBER_ID, "member").ok).toBe(true);
    expect(authorizeMemberRemove("admin", ADMIN_ID, MEMBER_ID, "member").ok).toBe(true);
    expect(authorizeMemberRemove("admin", ADMIN_ID, OWNER_ID, "admin").ok).toBe(false);
    expect(authorizeMemberRemove("member", MEMBER_ID, ADMIN_ID, "viewer").ok).toBe(false);
  });
});
