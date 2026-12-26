"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db";
import { boards, workspaceMembers, workspaces } from "@/db/schema";
import { isDatabaseConfigured } from "@/lib/env";
import {
  findAuthUserByEmail,
  getBoardInWorkspace,
  getWorkspaceById,
  getWorkspaceMembership,
} from "@/lib/workspaces/queries";
import {
  authorizeBoardManage,
  authorizeMemberInvite,
  authorizeMemberRemove,
  authorizeMemberRoleChange,
  authorizeWorkspaceDelete,
  authorizeWorkspaceUpdate,
  getAuthenticatedUser,
} from "@/lib/workspaces/rbac";
import {
  createBoardSchema,
  createWorkspaceSchema,
  deleteBoardSchema,
  deleteWorkspaceSchema,
  inviteMemberSchema,
  removeMemberSchema,
  renameBoardSchema,
  updateMemberRoleSchema,
  updateWorkspaceSchema,
} from "@/lib/workspaces/schemas";

export interface WorkspaceActionState {
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
}

function isUniqueViolation(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }
  const record = error as { code?: unknown; cause?: unknown };
  if (record.code === "23505") {
    return true;
  }
  if (typeof record.cause === "object" && record.cause !== null) {
    const cause = record.cause as { code?: unknown };
    return cause.code === "23505";
  }
  return false;
}

/**
 * Creates a new workspace and assigns the current user as owner.
 */
export async function createWorkspaceAction(
  _prevState: WorkspaceActionState,
  formData: FormData
): Promise<WorkspaceActionState> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { error: "You must be signed in to create a workspace." };
  }
  if (!isDatabaseConfigured()) {
    return { error: "DATABASE_URL is not configured yet." };
  }

  const parsed = createWorkspaceSchema.safeParse({
    name: formData.get("name"),
    slug: typeof formData.get("slug") === "string" ? formData.get("slug") : undefined,
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const db = getDb();

  try {
    await db.transaction(async (tx) => {
      const [created] = await tx
        .insert(workspaces)
        .values({
          name: parsed.data.name,
          slug: parsed.data.slug,
          createdBy: user.id,
        })
        .returning({ id: workspaces.id });

      if (!created) {
        throw new Error("Failed to create workspace.");
      }

      await tx.insert(workspaceMembers).values({
        workspaceId: created.id,
        userId: user.id,
        role: "owner",
      });
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return {
        error: "That workspace slug is already taken.",
        fieldErrors: { slug: ["Choose a different slug."] },
      };
    }
    return { error: "Could not create workspace. Please try again." };
  }

  revalidatePath("/workspaces");
  redirect(`/workspaces/${parsed.data.slug}`);
}

/**
 * Updates a workspace's name and slug (owner or admin only).
 */
export async function updateWorkspaceAction(
  _prevState: WorkspaceActionState,
  formData: FormData
): Promise<WorkspaceActionState> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { error: "You must be signed in." };
  }
  if (!isDatabaseConfigured()) {
    return { error: "DATABASE_URL is not configured yet." };
  }

  const parsed = updateWorkspaceSchema.safeParse({
    workspaceId: formData.get("workspaceId"),
    name: formData.get("name"),
    slug: formData.get("slug"),
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const [membership, existingWorkspace] = await Promise.all([
    getWorkspaceMembership(parsed.data.workspaceId, user.id),
    getWorkspaceById(parsed.data.workspaceId),
  ]);

  const authz = authorizeWorkspaceUpdate(membership?.role ?? null);
  if (!authz.ok) {
    return { error: authz.error };
  }
  if (!existingWorkspace) {
    return { error: "Workspace not found." };
  }

  const db = getDb();

  try {
    await db
      .update(workspaces)
      .set({
        name: parsed.data.name,
        slug: parsed.data.slug,
      })
      .where(eq(workspaces.id, parsed.data.workspaceId));
  } catch (error) {
    if (isUniqueViolation(error)) {
      return {
        error: "That workspace slug is already taken.",
        fieldErrors: { slug: ["Choose a different slug."] },
      };
    }
    return { error: "Could not update workspace settings." };
  }

  revalidatePath("/workspaces");
  revalidatePath(`/workspaces/${existingWorkspace.slug}`);
  revalidatePath(`/workspaces/${existingWorkspace.slug}/members`);

  if (existingWorkspace.slug !== parsed.data.slug) {
    revalidatePath(`/workspaces/${parsed.data.slug}`);
    revalidatePath(`/workspaces/${parsed.data.slug}/members`);
    redirect(`/workspaces/${parsed.data.slug}/members`);
  }

  return { message: "Workspace settings updated." };
}

/**
 * Deletes a workspace after verifying owner role and exact name confirmation.
 */
export async function deleteWorkspaceAction(
  _prevState: WorkspaceActionState,
  formData: FormData
): Promise<WorkspaceActionState> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { error: "You must be signed in." };
  }
  if (!isDatabaseConfigured()) {
    return { error: "DATABASE_URL is not configured yet." };
  }

  const parsed = deleteWorkspaceSchema.safeParse({
    workspaceId: formData.get("workspaceId"),
    confirmName: formData.get("confirmName"),
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const [membership, workspace] = await Promise.all([
    getWorkspaceMembership(parsed.data.workspaceId, user.id),
    getWorkspaceById(parsed.data.workspaceId),
  ]);

  if (!workspace || !membership) {
    return { error: "You do not have access to this workspace." };
  }

  const authz = authorizeWorkspaceDelete(membership.role, workspace.name, parsed.data.confirmName);
  if (!authz.ok) {
    return { error: authz.error };
  }

  const db = getDb();
  await db.delete(workspaces).where(eq(workspaces.id, workspace.id));

  revalidatePath("/workspaces");
  redirect("/workspaces");
}

/**
 * Creates a board inside a workspace (owner or admin only).
 */
export async function createBoardAction(
  _prevState: WorkspaceActionState,
  formData: FormData
): Promise<WorkspaceActionState> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { error: "You must be signed in." };
  }
  if (!isDatabaseConfigured()) {
    return { error: "DATABASE_URL is not configured yet." };
  }

  const parsed = createBoardSchema.safeParse({
    workspaceId: formData.get("workspaceId"),
    title: formData.get("title"),
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const [membership, workspace] = await Promise.all([
    getWorkspaceMembership(parsed.data.workspaceId, user.id),
    getWorkspaceById(parsed.data.workspaceId),
  ]);

  const authz = authorizeBoardManage(membership?.role ?? null);
  if (!authz.ok) {
    return { error: authz.error };
  }
  if (!workspace) {
    return { error: "Workspace not found." };
  }

  const db = getDb();
  await db.insert(boards).values({
    workspaceId: workspace.id,
    title: parsed.data.title,
  });

  revalidatePath("/workspaces");
  revalidatePath(`/workspaces/${workspace.slug}`);
  return { message: "Board created." };
}

/**
 * Renames a board scoped to its workspace (owner or admin only).
 */
export async function renameBoardAction(
  _prevState: WorkspaceActionState,
  formData: FormData
): Promise<WorkspaceActionState> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { error: "You must be signed in." };
  }
  if (!isDatabaseConfigured()) {
    return { error: "DATABASE_URL is not configured yet." };
  }

  const parsed = renameBoardSchema.safeParse({
    workspaceId: formData.get("workspaceId"),
    boardId: formData.get("boardId"),
    title: formData.get("title"),
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const [membership, workspace, board] = await Promise.all([
    getWorkspaceMembership(parsed.data.workspaceId, user.id),
    getWorkspaceById(parsed.data.workspaceId),
    getBoardInWorkspace(parsed.data.workspaceId, parsed.data.boardId),
  ]);

  const authz = authorizeBoardManage(
    membership?.role ?? null,
    board?.workspaceId,
    parsed.data.workspaceId
  );
  if (!authz.ok) {
    return { error: authz.error };
  }
  if (!workspace || !board) {
    return { error: "Board not found in this workspace." };
  }

  const db = getDb();
  await db
    .update(boards)
    .set({ title: parsed.data.title })
    .where(and(eq(boards.id, board.id), eq(boards.workspaceId, workspace.id)));

  revalidatePath(`/workspaces/${workspace.slug}`);
  revalidatePath(`/workspaces/${workspace.slug}/boards/${board.id}`);
  return { message: "Board renamed." };
}

/**
 * Deletes a board scoped to its workspace (owner or admin only).
 */
export async function deleteBoardAction(
  _prevState: WorkspaceActionState,
  formData: FormData
): Promise<WorkspaceActionState> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { error: "You must be signed in." };
  }
  if (!isDatabaseConfigured()) {
    return { error: "DATABASE_URL is not configured yet." };
  }

  const parsed = deleteBoardSchema.safeParse({
    workspaceId: formData.get("workspaceId"),
    boardId: formData.get("boardId"),
  });

  if (!parsed.success) {
    return { error: "Invalid board deletion request." };
  }

  const [membership, workspace, board] = await Promise.all([
    getWorkspaceMembership(parsed.data.workspaceId, user.id),
    getWorkspaceById(parsed.data.workspaceId),
    getBoardInWorkspace(parsed.data.workspaceId, parsed.data.boardId),
  ]);

  const authz = authorizeBoardManage(
    membership?.role ?? null,
    board?.workspaceId,
    parsed.data.workspaceId
  );
  if (!authz.ok) {
    return { error: authz.error };
  }
  if (!workspace || !board) {
    return { error: "Board not found in this workspace." };
  }

  const db = getDb();
  await db.delete(boards).where(and(eq(boards.id, board.id), eq(boards.workspaceId, workspace.id)));

  revalidatePath("/workspaces");
  revalidatePath(`/workspaces/${workspace.slug}`);
  return { message: "Board deleted." };
}

/**
 * Invites an existing registered user by email into the workspace.
 */
export async function inviteMemberAction(
  _prevState: WorkspaceActionState,
  formData: FormData
): Promise<WorkspaceActionState> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { error: "You must be signed in." };
  }
  if (!isDatabaseConfigured()) {
    return { error: "DATABASE_URL is not configured yet." };
  }

  const parsed = inviteMemberSchema.safeParse({
    workspaceId: formData.get("workspaceId"),
    email: formData.get("email"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const [membership, workspace] = await Promise.all([
    getWorkspaceMembership(parsed.data.workspaceId, user.id),
    getWorkspaceById(parsed.data.workspaceId),
  ]);

  const authz = authorizeMemberInvite(membership?.role ?? null, parsed.data.role);
  if (!authz.ok) {
    return { error: authz.error };
  }
  if (!workspace) {
    return { error: "Workspace not found." };
  }

  const targetUser = await findAuthUserByEmail(parsed.data.email);
  if (!targetUser) {
    return {
      error: "No registered account found for that email. Ask them to sign up first.",
    };
  }

  const existingMember = await getWorkspaceMembership(workspace.id, targetUser.id);
  if (existingMember) {
    return { error: "This user is already a member of the workspace." };
  }

  const db = getDb();
  await db.insert(workspaceMembers).values({
    workspaceId: workspace.id,
    userId: targetUser.id,
    role: parsed.data.role,
  });

  revalidatePath(`/workspaces/${workspace.slug}/members`);
  return { message: `Added ${targetUser.email} as ${parsed.data.role}.` };
}

/**
 * Updates a workspace member's role following strict owner/admin hierarchy.
 */
export async function updateMemberRoleAction(
  _prevState: WorkspaceActionState,
  formData: FormData
): Promise<WorkspaceActionState> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { error: "You must be signed in." };
  }
  if (!isDatabaseConfigured()) {
    return { error: "DATABASE_URL is not configured yet." };
  }

  const parsed = updateMemberRoleSchema.safeParse({
    workspaceId: formData.get("workspaceId"),
    targetUserId: formData.get("targetUserId"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    return { error: "Invalid role update request." };
  }

  const [actorMembership, targetMembership, workspace] = await Promise.all([
    getWorkspaceMembership(parsed.data.workspaceId, user.id),
    getWorkspaceMembership(parsed.data.workspaceId, parsed.data.targetUserId),
    getWorkspaceById(parsed.data.workspaceId),
  ]);

  const authz = authorizeMemberRoleChange(
    actorMembership?.role ?? null,
    user.id,
    parsed.data.targetUserId,
    targetMembership?.role ?? null,
    parsed.data.role
  );
  if (!authz.ok) {
    return { error: authz.error };
  }
  if (!workspace) {
    return { error: "Workspace not found." };
  }

  const db = getDb();
  await db
    .update(workspaceMembers)
    .set({ role: parsed.data.role })
    .where(
      and(
        eq(workspaceMembers.workspaceId, workspace.id),
        eq(workspaceMembers.userId, parsed.data.targetUserId)
      )
    );

  revalidatePath(`/workspaces/${workspace.slug}/members`);
  return { message: "Member role updated." };
}

/**
 * Removes a member from the workspace, or allows a non-owner to leave on their own.
 */
export async function removeMemberAction(
  _prevState: WorkspaceActionState,
  formData: FormData
): Promise<WorkspaceActionState> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { error: "You must be signed in." };
  }
  if (!isDatabaseConfigured()) {
    return { error: "DATABASE_URL is not configured yet." };
  }

  const parsed = removeMemberSchema.safeParse({
    workspaceId: formData.get("workspaceId"),
    targetUserId: formData.get("targetUserId"),
  });

  if (!parsed.success) {
    return { error: "Invalid member removal request." };
  }

  const [actorMembership, targetMembership, workspace] = await Promise.all([
    getWorkspaceMembership(parsed.data.workspaceId, user.id),
    getWorkspaceMembership(parsed.data.workspaceId, parsed.data.targetUserId),
    getWorkspaceById(parsed.data.workspaceId),
  ]);

  const authz = authorizeMemberRemove(
    actorMembership?.role ?? null,
    user.id,
    parsed.data.targetUserId,
    targetMembership?.role ?? null
  );
  if (!authz.ok) {
    return { error: authz.error };
  }
  if (!workspace) {
    return { error: "Workspace not found." };
  }

  const db = getDb();
  await db
    .delete(workspaceMembers)
    .where(
      and(
        eq(workspaceMembers.workspaceId, workspace.id),
        eq(workspaceMembers.userId, parsed.data.targetUserId)
      )
    );

  revalidatePath("/workspaces");
  revalidatePath(`/workspaces/${workspace.slug}/members`);

  if (parsed.data.targetUserId === user.id) {
    redirect("/workspaces");
  }

  return { message: "Member removed." };
}
