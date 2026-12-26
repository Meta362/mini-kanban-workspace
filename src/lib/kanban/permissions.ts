export type WorkspaceRole = "owner" | "admin" | "member" | "viewer";
export type AssignableWorkspaceRole = Exclude<WorkspaceRole, "owner">;

/**
 * Returns true if the role can view boards, tasks, and comments.
 */
export function canViewBoard(role: WorkspaceRole): boolean {
  return role === "owner" || role === "admin" || role === "member" || role === "viewer";
}

/**
 * Returns true if the role can add comments to tasks.
 */
export function canComment(role: WorkspaceRole): boolean {
  return role !== "viewer";
}

/**
 * Returns true if the role can create, edit, or drag-and-drop tasks.
 */
export function canEditTasks(role: WorkspaceRole): boolean {
  return role !== "viewer";
}

/**
 * Returns true if the role can create or delete columns and boards.
 */
export function canManageBoardStructure(role: WorkspaceRole): boolean {
  return role === "owner" || role === "admin";
}

/**
 * Returns true if `actorRole` can invite, remove, or change the role of a `targetRole` member.
 * Owners can manage admins, members, and viewers. Admins can manage members and viewers only.
 */
export function canManageMembers(actorRole: WorkspaceRole, targetRole: WorkspaceRole): boolean {
  if (actorRole === "owner") {
    return targetRole !== "owner";
  }
  if (actorRole === "admin") {
    return targetRole === "member" || targetRole === "viewer";
  }
  return false;
}

/**
 * Returns true if the role can update workspace name or slug.
 */
export function canUpdateWorkspace(role: WorkspaceRole): boolean {
  return role === "owner" || role === "admin";
}

/**
 * Returns true if the role can leave the workspace on their own.
 * Owners must transfer ownership or delete the workspace instead.
 */
export function canLeaveWorkspace(role: WorkspaceRole): boolean {
  return role !== "owner";
}

/**
 * Returns the list of non-owner roles that `actorRole` is allowed to assign.
 */
export function getAssignableRoles(actorRole: WorkspaceRole): AssignableWorkspaceRole[] {
  if (actorRole === "owner") {
    return ["admin", "member", "viewer"];
  }
  if (actorRole === "admin") {
    return ["member", "viewer"];
  }
  return [];
}

/**
 * Returns true if `actorRole` can change a member's role from `currentTargetRole` to `nextTargetRole`.
 */
export function canChangeMemberRole(
  actorRole: WorkspaceRole,
  currentTargetRole: WorkspaceRole,
  nextTargetRole: WorkspaceRole
): boolean {
  return (
    canManageMembers(actorRole, currentTargetRole) && canManageMembers(actorRole, nextTargetRole)
  );
}

/**
 * Returns true if the role can delete the workspace.
 */
export function canDeleteWorkspace(role: WorkspaceRole): boolean {
  return role === "owner";
}
