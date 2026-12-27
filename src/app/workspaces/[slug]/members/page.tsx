import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { WorkspaceHeader } from "@/components/workspaces/WorkspaceHeader";
import { WorkspaceMembersView } from "@/components/workspaces/WorkspaceMembersView";
import { isDatabaseConfigured } from "@/lib/env";
import {
  getWorkspaceForUserBySlug,
  listUserWorkspaces,
  listWorkspaceMembers,
} from "@/lib/workspaces/queries";
import { getAuthenticatedUser } from "@/lib/workspaces/rbac";

interface WorkspaceMembersPageProps {
  params: Promise<{ slug: string }>;
}

async function WorkspaceMembersContent({ params }: WorkspaceMembersPageProps) {
  const { slug } = await params;
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/workspaces/${slug}/members`)}`);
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

  const members = await listWorkspaceMembers(current.workspace.id);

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

      <WorkspaceMembersView
        workspaceId={current.workspace.id}
        workspaceName={current.workspace.name}
        workspaceSlug={current.workspace.slug}
        actorUserId={user.id}
        actorRole={current.role}
        members={members}
      />
    </div>
  );
}

export default function WorkspaceMembersPage({ params }: WorkspaceMembersPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 px-6 py-10 text-sm text-slate-500 dark:bg-[#090d16] dark:text-slate-400">
          កំពុងផ្ទុកសមាជិក...
        </div>
      }
    >
      <WorkspaceMembersContent params={params} />
    </Suspense>
  );
}
