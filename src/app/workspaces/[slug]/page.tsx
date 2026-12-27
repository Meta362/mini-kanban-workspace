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

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{current.workspace.name}</h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            /{current.workspace.slug}
          </p>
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
        <div className="min-h-screen bg-slate-50 px-6 py-10 text-sm text-slate-500 dark:bg-[#090d16] dark:text-slate-400">
          កំពុងផ្ទុកកន្លែងធ្វើការ...
        </div>
      }
    >
      <WorkspaceDetailContent params={params} />
    </Suspense>
  );
}
