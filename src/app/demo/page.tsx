import type { Metadata } from "next";
import { Suspense } from "react";
import { DemoWorkspaceClient } from "@/components/demo/DemoWorkspaceClient";

export const metadata: Metadata = {
  title: "Demo Workspace | Kanban Workspace",
  description:
    "Interactive browser sandbox for Mini Kanban Workspace with drag-and-drop, filters, and RBAC role switching.",
};

export default function DemoPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-50 px-6 py-10 text-sm text-zinc-500 dark:bg-zinc-950 dark:text-zinc-400">
          Loading demo workspace...
        </div>
      }
    >
      <DemoWorkspaceClient />
    </Suspense>
  );
}
