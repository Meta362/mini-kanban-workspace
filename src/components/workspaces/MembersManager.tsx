"use client";

import { useActionState } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { formatLocalizedDate, getMemberDisplayName } from "@/lib/i18n/messages";
import {
  canLeaveWorkspace,
  canManageMembers,
  getAssignableRoles,
  type WorkspaceRole,
} from "@/lib/kanban/permissions";
import {
  inviteMemberAction,
  removeMemberAction,
  updateMemberRoleAction,
  type WorkspaceActionState,
} from "@/lib/workspaces/actions";
import type { WorkspaceMemberDetails } from "@/lib/workspaces/queries";

interface MembersManagerProps {
  workspaceId: string;
  actorUserId: string;
  actorRole: WorkspaceRole;
  members: WorkspaceMemberDetails[];
}

const initialState: WorkspaceActionState = {};

function MemberRow({
  member,
  workspaceId,
  actorUserId,
  actorRole,
}: {
  member: WorkspaceMemberDetails;
  workspaceId: string;
  actorUserId: string;
  actorRole: WorkspaceRole;
}) {
  const { locale, t } = useLocale();
  const [roleState, roleFormAction, isUpdatingRole] = useActionState(
    updateMemberRoleAction,
    initialState
  );
  const [removeState, removeFormAction, isRemoving] = useActionState(
    removeMemberAction,
    initialState
  );

  const isSelf = member.userId === actorUserId;
  const canManageTarget = !isSelf && canManageMembers(actorRole, member.role);
  const assignableRoles = getAssignableRoles(actorRole);
  const canSelfLeave = isSelf && canLeaveWorkspace(actorRole);
  const displayName = getMemberDisplayName(member.email, member.userId, locale);

  return (
    <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
            {member.email ?? displayName}
          </span>
          {isSelf ? (
            <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[11px] font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
              {t.workspaces.youBadge}
            </span>
          ) : null}
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {t.common.roles[member.role]}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {t.workspaces.joinedPrefix} {formatLocalizedDate(member.joinedAt.toISOString(), locale)}
        </p>
        {roleState.error ? (
          <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{roleState.error}</p>
        ) : null}
        {removeState.error ? (
          <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{removeState.error}</p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {canManageTarget && assignableRoles.length > 0 ? (
          <form action={roleFormAction} className="flex items-center gap-2">
            <input type="hidden" name="workspaceId" value={workspaceId} />
            <input type="hidden" name="targetUserId" value={member.userId} />
            <label htmlFor={`role-${member.userId}`} className="sr-only">
              {t.workspaces.memberRoleAria} {member.email ?? member.userId}
            </label>
            <select
              id={`role-${member.userId}`}
              name="role"
              defaultValue={member.role}
              className="rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {assignableRoles.map((roleOption) => (
                <option key={roleOption} value={roleOption}>
                  {t.common.roles[roleOption]}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={isUpdatingRole}
              className="rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {isUpdatingRole ? t.workspaces.updatingButton : t.workspaces.updateButton}
            </button>
          </form>
        ) : null}

        {canManageTarget || canSelfLeave ? (
          <form action={removeFormAction}>
            <input type="hidden" name="workspaceId" value={workspaceId} />
            <input type="hidden" name="targetUserId" value={member.userId} />
            <button
              type="submit"
              disabled={isRemoving}
              className="rounded-xl border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-60 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
            >
              {isRemoving
                ? t.workspaces.removingButton
                : isSelf
                  ? t.workspaces.leaveButton
                  : t.workspaces.removeButton}
            </button>
          </form>
        ) : null}
      </div>
    </li>
  );
}

export function MembersManager({
  workspaceId,
  actorUserId,
  actorRole,
  members,
}: MembersManagerProps) {
  const { t } = useLocale();
  const assignableRoles = getAssignableRoles(actorRole);
  const [inviteState, inviteFormAction, isInviting] = useActionState(
    inviteMemberAction,
    initialState
  );

  return (
    <div className="space-y-6">
      {assignableRoles.length > 0 ? (
        <form
          action={inviteFormAction}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
          noValidate
        >
          <input type="hidden" name="workspaceId" value={workspaceId} />
          <h2 className="text-base font-semibold">{t.workspaces.inviteMemberTitle}</h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {t.workspaces.inviteMemberSubtitle}
          </p>

          {inviteState.error ? (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
            >
              {inviteState.error}
            </div>
          ) : null}

          {inviteState.message ? (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
              {inviteState.message}
            </div>
          ) : null}

          <div className="mt-4 flex flex-wrap gap-3">
            <div className="min-w-[220px] flex-1">
              <label htmlFor="invite-email" className="sr-only">
                {t.workspaces.memberEmailAria}
              </label>
              <input
                id="invite-email"
                name="email"
                type="email"
                required
                placeholder={t.workspaces.memberEmailPlaceholder}
                className="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
              />
              {inviteState.fieldErrors?.email?.[0] ? (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {inviteState.fieldErrors.email[0]}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="invite-role" className="sr-only">
                {t.workspaces.memberRoleAria}
              </label>
              <select
                id="invite-role"
                name="role"
                defaultValue="member"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {assignableRoles.map((roleOption) => (
                  <option key={roleOption} value={roleOption}>
                    {t.common.roles[roleOption]}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={isInviting}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              {isInviting ? t.workspaces.addingMember : t.workspaces.addMemberButton}
            </button>
          </div>
        </form>
      ) : null}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold">
          {t.workspaces.workspaceMembersTitle} ({members.length})
        </h2>
        <ul className="mt-2 divide-y divide-slate-200 dark:divide-slate-800">
          {members.map((member) => (
            <MemberRow
              key={member.userId}
              member={member}
              workspaceId={workspaceId}
              actorUserId={actorUserId}
              actorRole={actorRole}
            />
          ))}
        </ul>
      </section>
    </div>
  );
}
