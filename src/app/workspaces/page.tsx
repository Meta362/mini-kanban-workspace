import { redirect } from "next/navigation";
import { Suspense } from "react";
import { WorkspaceHeader } from "@/components/workspaces/WorkspaceHeader";
import { WorkspacesIndexView } from "@/components/workspaces/WorkspacesIndexView";
import { isDatabaseConfigured } from "@/lib/env";
import { listUserWorkspaces } from "@/lib/workspaces/queries";
import { getAuthenticatedUser } from "@/lib/workspaces/rbac";

async function WorkspacesContent() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login?next=/workspaces");
  }

  const dbConfigured = isDatabaseConfigured();
  const workspaces = dbConfigured ? await listUserWorkspaces(user.id) : [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#090d16] dark:text-slate-100">
      <WorkspaceHeader userEmail={user.email} workspaces={workspaces} />
      <WorkspacesIndexView dbConfigured={dbConfigured} workspaces={workspaces} />
    </div>
  );
}

export default function WorkspacesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 px-6 py-10 text-sm text-slate-500 dark:bg-[#090d16] dark:text-slate-400">
          កំពុងផ្ទុកកន្លែងធ្វើការ...
        </div>
      }
    >
      <WorkspacesContent />
    </Suspense>
  );
}
