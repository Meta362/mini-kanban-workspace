"use client";

import { useLocale } from "@/components/i18n/LocaleProvider";
import { MembersManager } from "@/components/workspaces/MembersManager";
import { WorkspaceSettingsForm } from "@/components/workspaces/WorkspaceSettingsForm";
import { WorkspaceSubnav } from "@/components/workspaces/WorkspaceSubnav";
import type { WorkspaceRole } from "@/lib/kanban/permissions";
import type { WorkspaceMemberDetails } from "@/lib/workspaces/queries";

interface WorkspaceMembersViewProps {
  workspaceId: string;
  workspaceName: string;
  workspaceSlug: string;
  actorUserId: string;
  actorRole: WorkspaceRole;
  members: WorkspaceMemberDetails[];
}

export function WorkspaceMembersView({
  workspaceId,
  workspaceName,
  workspaceSlug,
  actorUserId,
  actorRole,
  members,
}: WorkspaceMembersViewProps) {
  const { t } = useLocale();

  return (
    <main className="mx-auto max-w-6xl px-5 py-10 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{workspaceName}</h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {t.workspaces.membersSubtitle}
        </p>
      </div>

      <WorkspaceSubnav slug={workspaceSlug} activeTab="members" />

      <div className="mt-8 space-y-6">
        <MembersManager
          workspaceId={workspaceId}
          actorUserId={actorUserId}
          actorRole={actorRole}
          members={members}
        />

        <WorkspaceSettingsForm
          workspaceId={workspaceId}
          workspaceName={workspaceName}
          workspaceSlug={workspaceSlug}
          role={actorRole}
        />
      </div>
    </main>
  );
}
