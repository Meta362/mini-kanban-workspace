import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { KanbanBoard } from "@/components/kanban/KanbanBoard";
import { WorkspaceHeader } from "@/components/workspaces/WorkspaceHeader";
import { isDatabaseConfigured } from "@/lib/env";
import { getBoardColumnsWithTasks } from "@/lib/kanban/queries";
import {
  getBoardInWorkspace,
  getWorkspaceForUserBySlug,
  listUserWorkspaces,
  listWorkspaceMembers,
} from "@/lib/workspaces/queries";
import { getAuthenticatedUser } from "@/lib/workspaces/rbac";

interface BoardDetailPageProps {
  params: Promise<{ slug: string; boardId: string }>;
}

async function BoardDetailContent({ params }: BoardDetailPageProps) {
  const { slug, boardId } = await params;
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/workspaces/${slug}/boards/${boardId}`)}`);
  }

  if (!isDatabaseConfigured()) {
    redirect("/workspaces");
  }

  const [workspaces, current] = await Promise.all([
    listUserWorkspaces(user.id),
    getWorkspaceForUserBySlug(slug, user.id),
  ]);

  if (!current) {
    notFound();
  }

  const board = await getBoardInWorkspace(current.workspace.id, boardId);
  if (!board) {
    notFound();
  }

  const [initialColumns, workspaceMembers] = await Promise.all([
    getBoardColumnsWithTasks(board.id),
    listWorkspaceMembers(current.workspace.id),
  ]);

  const members = workspaceMembers.map((m) => ({
    userId: m.userId,
    email: m.email,
    role: m.role,
  }));

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <WorkspaceHeader
        userEmail={user.email}
        workspaces={workspaces}
        activeWorkspace={{
          name: current.workspace.name,
          slug: current.workspace.slug,
          role: current.role,
        }}
      />

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href={`/workspaces/${current.workspace.slug}`}
              className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              &larr; Back to {current.workspace.name}
            </Link>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight">{board.title}</h1>
          </div>

          <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium capitalize text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            Role: {current.role}
          </span>
        </div>

        <KanbanBoard
          key={board.id}
          workspaceId={current.workspace.id}
          boardId={board.id}
          role={current.role}
          currentUserId={user.id}
          members={members}
          initialColumns={initialColumns}
        />
      </main>
    </div>
  );
}

export default function BoardDetailPage({ params }: BoardDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-50 px-6 py-10 text-sm text-zinc-500 dark:bg-zinc-950 dark:text-zinc-400">
          Loading board...
        </div>
      }
    >
      <BoardDetailContent params={params} />
    </Suspense>
  );
}
