import type { Metadata } from "next";
import { Suspense } from "react";
import { DemoWorkspaceClient } from "@/components/demo/DemoWorkspaceClient";

export const metadata: Metadata = {
  title: "Demo Workspace | Kanban Workspace",
  description:
    "Interactive browser sandbox for Mini Kanban Workspace with drag-and-drop, Khmer/English UI, filters, and RBAC role switching.",
};

export default function DemoPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 px-6 py-10 text-sm text-slate-500 dark:bg-[#090d16] dark:text-slate-400">
          កំពុងផ្ទុកក្ដារ Demo...
        </div>
      }
    >
      <DemoWorkspaceClient />
    </Suspense>
  );
}
