import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { BoardList } from "@/components/workspaces/BoardList";
import { WorkspaceHeader } from "@/components/workspaces/WorkspaceHeader";
import { WorkspaceSubnav } from "@/components/workspaces/WorkspaceSubnav";
import { isDatabaseConfigured } from "@/lib/env";
import {
  getWorkspaceForUserBySlug,
  listUserWorkspaces,
  listWorkspaceBoards,
} from "@/lib/workspaces/queries";
import { getAuthenticatedUser } from "@/lib/workspaces/rbac";

interface WorkspaceDetailPageProps {
  params: Promise<{ slug: string }>;
}

async function WorkspaceDetailContent({ params }: WorkspaceDetailPageProps) {
  const { slug } = await params;
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/workspaces/${slug}`)}`);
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

  const boards = await listWorkspaceBoards(current.workspace.id);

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

      <main className="mx-auto max-w-5xl px-6 py-10">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{current.workspace.name}</h1>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">/{current.workspace.slug}</p>
        </div>

        <WorkspaceSubnav slug={current.workspace.slug} activeTab="boards" />

        <BoardList
          workspaceId={current.workspace.id}
          workspaceSlug={current.workspace.slug}
          role={current.role}
          boards={boards}
        />
      </main>
    </div>
  );
}

export default function WorkspaceDetailPage({ params }: WorkspaceDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-50 px-6 py-10 text-sm text-zinc-500 dark:bg-zinc-950 dark:text-zinc-400">
          Loading workspace...
        </div>
      }
    >
      <WorkspaceDetailContent params={params} />
    </Suspense>
  );
}
