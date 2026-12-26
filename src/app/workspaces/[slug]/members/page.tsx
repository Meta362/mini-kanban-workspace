import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { MembersManager } from "@/components/workspaces/MembersManager";
import { WorkspaceHeader } from "@/components/workspaces/WorkspaceHeader";
import { WorkspaceSettingsForm } from "@/components/workspaces/WorkspaceSettingsForm";
import { WorkspaceSubnav } from "@/components/workspaces/WorkspaceSubnav";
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
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Manage team access, roles, and workspace settings.
          </p>
        </div>

        <WorkspaceSubnav slug={current.workspace.slug} activeTab="members" />

        <div className="mt-8 space-y-6">
          <MembersManager
            workspaceId={current.workspace.id}
            actorUserId={user.id}
            actorRole={current.role}
            members={members}
          />

          <WorkspaceSettingsForm
            workspaceId={current.workspace.id}
            workspaceName={current.workspace.name}
            workspaceSlug={current.workspace.slug}
            role={current.role}
          />
        </div>
      </main>
    </div>
  );
}

export default function WorkspaceMembersPage({ params }: WorkspaceMembersPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-50 px-6 py-10 text-sm text-zinc-500 dark:bg-zinc-950 dark:text-zinc-400">
          Loading members...
        </div>
      }
    >
      <WorkspaceMembersContent params={params} />
    </Suspense>
  );
}
