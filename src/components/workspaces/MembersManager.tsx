"use client";

import { useActionState } from "react";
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

  return (
    <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {member.email ?? member.userId.slice(0, 8)}
          </span>
          {isSelf ? (
            <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              You
            </span>
          ) : null}
          <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium capitalize text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            {member.role}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
          Joined {new Date(member.joinedAt).toLocaleDateString()}
        </p>
        {roleState.error ? (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">{roleState.error}</p>
        ) : null}
        {removeState.error ? (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">{removeState.error}</p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {canManageTarget && assignableRoles.length > 0 ? (
          <form action={roleFormAction} className="flex items-center gap-2">
            <input type="hidden" name="workspaceId" value={workspaceId} />
            <input type="hidden" name="targetUserId" value={member.userId} />
            <label htmlFor={`role-${member.userId}`} className="sr-only">
              Role for {member.email ?? member.userId}
            </label>
            <select
              id={`role-${member.userId}`}
              name="role"
              defaultValue={member.role}
              className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            >
              {assignableRoles.map((roleOption) => (
                <option key={roleOption} value={roleOption}>
                  {roleOption}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={isUpdatingRole}
              className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-100 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              {isUpdatingRole ? "Saving..." : "Update"}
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
              className="rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-60 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              {isRemoving ? "Removing..." : isSelf ? "Leave" : "Remove"}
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
          className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
          noValidate
        >
          <input type="hidden" name="workspaceId" value={workspaceId} />
          <h2 className="text-base font-semibold">Invite member</h2>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            Add a registered user by their account email address.
          </p>

          {inviteState.error ? (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
            >
              {inviteState.error}
            </div>
          ) : null}

          {inviteState.message ? (
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
              {inviteState.message}
            </div>
          ) : null}

          <div className="mt-4 flex flex-wrap gap-3">
            <div className="min-w-[220px] flex-1">
              <label htmlFor="invite-email" className="sr-only">
                Member email
              </label>
              <input
                id="invite-email"
                name="email"
                type="email"
                required
                placeholder="teammate@example.com"
                className="block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-400"
              />
              {inviteState.fieldErrors?.email?.[0] ? (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {inviteState.fieldErrors.email[0]}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="invite-role" className="sr-only">
                Role
              </label>
              <select
                id="invite-role"
                name="role"
                defaultValue="member"
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              >
                {assignableRoles.map((roleOption) => (
                  <option key={roleOption} value={roleOption}>
                    {roleOption}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={isInviting}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {isInviting ? "Adding..." : "Add member"}
            </button>
          </div>
        </form>
      ) : null}

      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-semibold">Workspace members ({members.length})</h2>
        <ul className="mt-2 divide-y divide-zinc-200 dark:divide-zinc-800">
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
