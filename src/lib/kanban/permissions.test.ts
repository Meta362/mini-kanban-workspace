import { describe, expect, it } from "vitest";
import {
  canChangeMemberRole,
  canComment,
  canDeleteWorkspace,
  canEditTasks,
  canLeaveWorkspace,
  canManageBoardStructure,
  canManageMembers,
  canUpdateWorkspace,
  canViewBoard,
  getAssignableRoles,
  type WorkspaceRole,
} from "./permissions";

const ALL_ROLES: WorkspaceRole[] = ["owner", "admin", "member", "viewer"];

describe("Kanban workspace RBAC permissions", () => {
  it("allows all roles to view boards, tasks, and comments", () => {
    for (const role of ALL_ROLES) {
      expect(canViewBoard(role)).toBe(true);
    }
  });

  it("allows owner, admin, and member to comment and edit tasks, but blocks viewer", () => {
    expect(canComment("owner")).toBe(true);
    expect(canComment("admin")).toBe(true);
    expect(canComment("member")).toBe(true);
    expect(canComment("viewer")).toBe(false);

    expect(canEditTasks("owner")).toBe(true);
    expect(canEditTasks("admin")).toBe(true);
    expect(canEditTasks("member")).toBe(true);
    expect(canEditTasks("viewer")).toBe(false);
  });

  it("allows only owner and admin to manage board and column structure", () => {
    expect(canManageBoardStructure("owner")).toBe(true);
    expect(canManageBoardStructure("admin")).toBe(true);
    expect(canManageBoardStructure("member")).toBe(false);
    expect(canManageBoardStructure("viewer")).toBe(false);
  });

  it("enforces member management hierarchy", () => {
    expect(canManageMembers("owner", "owner")).toBe(false);
    expect(canManageMembers("owner", "admin")).toBe(true);
    expect(canManageMembers("owner", "member")).toBe(true);
    expect(canManageMembers("owner", "viewer")).toBe(true);

    expect(canManageMembers("admin", "owner")).toBe(false);
    expect(canManageMembers("admin", "admin")).toBe(false);
    expect(canManageMembers("admin", "member")).toBe(true);
    expect(canManageMembers("admin", "viewer")).toBe(true);

    for (const target of ALL_ROLES) {
      expect(canManageMembers("member", target)).toBe(false);
      expect(canManageMembers("viewer", target)).toBe(false);
    }
  });

  it("allows only owner and admin to update workspace metadata", () => {
    expect(canUpdateWorkspace("owner")).toBe(true);
    expect(canUpdateWorkspace("admin")).toBe(true);
    expect(canUpdateWorkspace("member")).toBe(false);
    expect(canUpdateWorkspace("viewer")).toBe(false);
  });

  it("allows non-owners to leave a workspace, but blocks owner self-leave", () => {
    expect(canLeaveWorkspace("owner")).toBe(false);
    expect(canLeaveWorkspace("admin")).toBe(true);
    expect(canLeaveWorkspace("member")).toBe(true);
    expect(canLeaveWorkspace("viewer")).toBe(true);
  });

  it("returns assignable roles scoped by actor hierarchy", () => {
    expect(getAssignableRoles("owner")).toEqual(["admin", "member", "viewer"]);
    expect(getAssignableRoles("admin")).toEqual(["member", "viewer"]);
    expect(getAssignableRoles("member")).toEqual([]);
    expect(getAssignableRoles("viewer")).toEqual([]);
  });

  it("enforces role change permissions for both current and target roles", () => {
    expect(canChangeMemberRole("owner", "member", "admin")).toBe(true);
    expect(canChangeMemberRole("owner", "admin", "viewer")).toBe(true);
    expect(canChangeMemberRole("owner", "owner", "admin")).toBe(false);
    expect(canChangeMemberRole("owner", "member", "owner")).toBe(false);

    expect(canChangeMemberRole("admin", "member", "viewer")).toBe(true);
    expect(canChangeMemberRole("admin", "member", "admin")).toBe(false);
    expect(canChangeMemberRole("admin", "admin", "member")).toBe(false);

    expect(canChangeMemberRole("member", "viewer", "member")).toBe(false);
  });

  it("allows only owner to delete the workspace", () => {
    expect(canDeleteWorkspace("owner")).toBe(true);
    expect(canDeleteWorkspace("admin")).toBe(false);
    expect(canDeleteWorkspace("member")).toBe(false);
    expect(canDeleteWorkspace("viewer")).toBe(false);
  });
});
