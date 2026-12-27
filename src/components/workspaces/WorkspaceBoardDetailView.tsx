"use client";

import Link from "next/link";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { KanbanBoard } from "@/components/kanban/KanbanBoard";
import type { WorkspaceRole } from "@/lib/kanban/permissions";
import type { BoardColumnData, BoardMemberOption } from "@/lib/kanban/types";

interface WorkspaceBoardDetailViewProps {
  workspaceId: string;
  workspaceName: string;
  workspaceSlug: string;
  boardId: string;
  boardTitle: string;
  role: WorkspaceRole;
  currentUserId: string;
  members: BoardMemberOption[];
  initialColumns: BoardColumnData[];
}

export function WorkspaceBoardDetailView({
  workspaceId,
  workspaceName,
  workspaceSlug,
  boardId,
  boardTitle,
  role,
  currentUserId,
  members,
  initialColumns,
}: WorkspaceBoardDetailViewProps) {
  const { t } = useLocale();

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href={`/workspaces/${workspaceSlug}`}
            className="text-xs font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-300"
          >
            &larr; {t.workspaces.backToWorkspace} {workspaceName}
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight">{boardTitle}</h1>
        </div>

        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
          {t.workspaces.roleBadgePrefix} {t.common.roles[role]}
        </span>
      </div>

      <KanbanBoard
        key={boardId}
        workspaceId={workspaceId}
        boardId={boardId}
        role={role}
        currentUserId={currentUserId}
        members={members}
        initialColumns={initialColumns}
      />
    </main>
  );
}
