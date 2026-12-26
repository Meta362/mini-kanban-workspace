import { and, count, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { boards, workspaceMembers, workspaces, type Board, type Workspace } from "@/db/schema";
import type { WorkspaceRole } from "@/lib/kanban/permissions";

export interface UserWorkspaceSummary {
  id: string;
  name: string;
  slug: string;
  role: WorkspaceRole;
  boardCount: number;
  createdAt: Date;
}

export interface WorkspaceMemberDetails {
  userId: string;
  email: string | null;
  role: WorkspaceRole;
  joinedAt: Date;
}

/**
 * Lists all workspaces the given user belongs to, along with their role and board count.
 */
export async function listUserWorkspaces(userId: string): Promise<UserWorkspaceSummary[]> {
  const db = getDb();

  const rows = await db
    .select({
      id: workspaces.id,
      name: workspaces.name,
      slug: workspaces.slug,
      role: workspaceMembers.role,
      createdAt: workspaces.createdAt,
      boardCount: count(boards.id),
    })
    .from(workspaceMembers)
    .innerJoin(workspaces, eq(workspaceMembers.workspaceId, workspaces.id))
    .leftJoin(boards, eq(boards.workspaceId, workspaces.id))
    .where(eq(workspaceMembers.userId, userId))
    .groupBy(
      workspaces.id,
      workspaces.name,
      workspaces.slug,
      workspaceMembers.role,
      workspaces.createdAt
    )
    .orderBy(desc(workspaces.createdAt));

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    role: row.role,
    boardCount: Number(row.boardCount),
    createdAt: row.createdAt,
  }));
}

/**
 * Returns the user's membership role in a workspace, or null if they are not a member.
 */
export async function getWorkspaceMembership(
  workspaceId: string,
  userId: string
): Promise<{ role: WorkspaceRole } | null> {
  const db = getDb();
  const [row] = await db
    .select({ role: workspaceMembers.role })
    .from(workspaceMembers)
    .where(and(eq(workspaceMembers.workspaceId, workspaceId), eq(workspaceMembers.userId, userId)))
    .limit(1);

  return row ? { role: row.role } : null;
}

/**
 * Returns a workspace by ID, or null if not found.
 */
export async function getWorkspaceById(workspaceId: string): Promise<Workspace | null> {
  const db = getDb();
  const [row] = await db.select().from(workspaces).where(eq(workspaces.id, workspaceId)).limit(1);

  return row ?? null;
}

/**
 * Loads a workspace by slug only if the given user is a member.
 * Returns null when either the workspace does not exist or the user is not a member.
 */
export async function getWorkspaceForUserBySlug(
  slug: string,
  userId: string
): Promise<{ workspace: Workspace; role: WorkspaceRole } | null> {
  const db = getDb();
  const [row] = await db
    .select({
      workspace: workspaces,
      role: workspaceMembers.role,
    })
    .from(workspaces)
    .innerJoin(
      workspaceMembers,
      and(eq(workspaceMembers.workspaceId, workspaces.id), eq(workspaceMembers.userId, userId))
    )
    .where(eq(workspaces.slug, slug))
    .limit(1);

  return row ?? null;
}

/**
 * Lists all boards in a workspace, newest first.
 */
export async function listWorkspaceBoards(workspaceId: string): Promise<Board[]> {
  const db = getDb();
  return db
    .select()
    .from(boards)
    .where(eq(boards.workspaceId, workspaceId))
    .orderBy(desc(boards.createdAt));
}

/**
 * Loads a board scoped strictly to `workspaceId` to prevent cross-workspace IDOR.
 */
export async function getBoardInWorkspace(
  workspaceId: string,
  boardId: string
): Promise<Board | null> {
  const db = getDb();
  const [row] = await db
    .select()
    .from(boards)
    .where(and(eq(boards.id, boardId), eq(boards.workspaceId, workspaceId)))
    .limit(1);

  return row ?? null;
}

function isWorkspaceRole(value: unknown): value is WorkspaceRole {
  return value === "owner" || value === "admin" || value === "member" || value === "viewer";
}

/**
 * Lists workspace members with their email from auth.users, ordered by role hierarchy.
 */
export async function listWorkspaceMembers(workspaceId: string): Promise<WorkspaceMemberDetails[]> {
  const db = getDb();
  const result = await db.execute(sql`
    SELECT
      wm.user_id AS "userId",
      u.email AS "email",
      wm.role AS "role",
      wm.joined_at AS "joinedAt"
    FROM public.workspace_members wm
    LEFT JOIN auth.users u ON u.id = wm.user_id
    WHERE wm.workspace_id = ${workspaceId}::uuid
    ORDER BY
      CASE wm.role
        WHEN 'owner' THEN 1
        WHEN 'admin' THEN 2
        WHEN 'member' THEN 3
        ELSE 4
      END,
      wm.joined_at ASC
  `);

  const members: WorkspaceMemberDetails[] = [];
  for (const raw of Array.from(result)) {
    const userId = typeof raw.userId === "string" ? raw.userId : "";
    const email = typeof raw.email === "string" ? raw.email : null;
    const role = isWorkspaceRole(raw.role) ? raw.role : "member";
    const joinedAt =
      raw.joinedAt instanceof Date ? raw.joinedAt : new Date(String(raw.joinedAt ?? ""));

    if (userId) {
      members.push({ userId, email, role, joinedAt });
    }
  }

  return members;
}

/**
 * Looks up a registered Supabase Auth user by email (case-insensitive).
 */
export async function findAuthUserByEmail(
  email: string
): Promise<{ id: string; email: string } | null> {
  const db = getDb();
  const result = await db.execute(sql`
    SELECT id, email
    FROM auth.users
    WHERE lower(email) = lower(${email})
    LIMIT 1
  `);

  const first = Array.from(result)[0];
  if (!first || typeof first.id !== "string" || typeof first.email !== "string") {
    return null;
  }

  return { id: first.id, email: first.email };
}
