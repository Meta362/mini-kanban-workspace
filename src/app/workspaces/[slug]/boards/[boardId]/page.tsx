import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { WorkspaceBoardDetailView } from "@/components/workspaces/WorkspaceBoardDetailView";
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
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#090d16] dark:text-slate-100">
      <WorkspaceHeader
        userEmail={user.email}
        workspaces={workspaces}
        activeWorkspace={{
          name: current.workspace.name,
          slug: current.workspace.slug,
          role: current.role,
        }}
      />

      <WorkspaceBoardDetailView
        workspaceId={current.workspace.id}
        workspaceName={current.workspace.name}
        workspaceSlug={current.workspace.slug}
        boardId={board.id}
        boardTitle={board.title}
        role={current.role}
        currentUserId={user.id}
        members={members}
        initialColumns={initialColumns}
      />
    </div>
  );
}

export default function BoardDetailPage({ params }: BoardDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 px-6 py-10 text-sm text-slate-500 dark:bg-[#090d16] dark:text-slate-400">
          កំពុងផ្ទុកក្ដារការងារ...
        </div>
      }
    >
      <BoardDetailContent params={params} />
    </Suspense>
  );
}
