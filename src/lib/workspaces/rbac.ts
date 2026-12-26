import { isSupabaseConfigured } from "@/lib/env";
import {
  canChangeMemberRole,
  canDeleteWorkspace,
  canLeaveWorkspace,
  canManageBoardStructure,
  canManageMembers,
  canUpdateWorkspace,
  type WorkspaceRole,
} from "@/lib/kanban/permissions";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AuthzResult = { ok: true } | { ok: false; error: string };

export interface AuthenticatedUser {
  id: string;
  email: string;
}

/**
 * Returns the authenticated Supabase user from the current request session, or null.
 */
export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    email: user.email ?? "",
  };
}

/**
 * Verifies whether the actor can update workspace metadata.
 */
export function authorizeWorkspaceUpdate(actorRole: WorkspaceRole | null): AuthzResult {
  if (!actorRole) {
    return { ok: false, error: "You do not have access to this workspace." };
  }
  if (!canUpdateWorkspace(actorRole)) {
    return { ok: false, error: "Only workspace owners and admins can update settings." };
  }
  return { ok: true };
}

/**
 * Verifies whether the actor can delete the workspace and confirmed the exact name.
 */
export function authorizeWorkspaceDelete(
  actorRole: WorkspaceRole | null,
  workspaceName: string,
  confirmName: string
): AuthzResult {
  if (!actorRole) {
    return { ok: false, error: "You do not have access to this workspace." };
  }
  if (!canDeleteWorkspace(actorRole)) {
    return { ok: false, error: "Only the workspace owner can delete this workspace." };
  }
  if (confirmName.trim() !== workspaceName.trim()) {
    return { ok: false, error: "Workspace name confirmation does not match." };
  }
  return { ok: true };
}

/**
 * Verifies whether the actor can create, rename, or delete a board in the workspace.
 * When `boardWorkspaceId` and `expectedWorkspaceId` are provided, also prevents cross-workspace IDOR.
 */
export function authorizeBoardManage(
  actorRole: WorkspaceRole | null,
  boardWorkspaceId?: string,
  expectedWorkspaceId?: string
): AuthzResult {
  if (!actorRole) {
    return { ok: false, error: "You do not have access to this workspace." };
  }
  if (!canManageBoardStructure(actorRole)) {
    return { ok: false, error: "Only workspace owners and admins can manage boards." };
  }
  if (
    boardWorkspaceId !== undefined &&
    expectedWorkspaceId !== undefined &&
    boardWorkspaceId !== expectedWorkspaceId
  ) {
    return { ok: false, error: "Board does not belong to this workspace." };
  }
  return { ok: true };
}

/**
 * Verifies whether the actor can invite a member with `requestedRole`.
 */
export function authorizeMemberInvite(
  actorRole: WorkspaceRole | null,
  requestedRole: WorkspaceRole
): AuthzResult {
  if (!actorRole) {
    return { ok: false, error: "You do not have access to this workspace." };
  }
  if (!canManageMembers(actorRole, requestedRole)) {
    return { ok: false, error: "You do not have permission to assign that role." };
  }
  return { ok: true };
}

/**
 * Verifies whether the actor can change a target member's role.
 */
export function authorizeMemberRoleChange(
  actorRole: WorkspaceRole | null,
  actorUserId: string,
  targetUserId: string,
  currentTargetRole: WorkspaceRole | null,
  nextRole: WorkspaceRole
): AuthzResult {
  if (!actorRole) {
    return { ok: false, error: "You do not have access to this workspace." };
  }
  if (actorUserId === targetUserId) {
    return { ok: false, error: "You cannot change your own role." };
  }
  if (!currentTargetRole) {
    return { ok: false, error: "Member not found in this workspace." };
  }
  if (!canChangeMemberRole(actorRole, currentTargetRole, nextRole)) {
    return { ok: false, error: "You do not have permission to change this member's role." };
  }
  return { ok: true };
}

/**
 * Verifies whether the actor can remove a member or leave the workspace themselves.
 */
export function authorizeMemberRemove(
  actorRole: WorkspaceRole | null,
  actorUserId: string,
  targetUserId: string,
  targetRole: WorkspaceRole | null
): AuthzResult {
  if (!actorRole) {
    return { ok: false, error: "You do not have access to this workspace." };
  }
  if (!targetRole) {
    return { ok: false, error: "Member not found in this workspace." };
  }
  if (actorUserId === targetUserId) {
    if (!canLeaveWorkspace(actorRole)) {
      return { ok: false, error: "Workspace owners cannot leave without deleting the workspace." };
    }
    return { ok: true };
  }
  if (!canManageMembers(actorRole, targetRole)) {
    return { ok: false, error: "You do not have permission to remove this member." };
  }
  return { ok: true };
}
