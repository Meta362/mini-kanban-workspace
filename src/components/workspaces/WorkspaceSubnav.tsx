import Link from "next/link";

interface WorkspaceSubnavProps {
  slug: string;
  activeTab: "boards" | "members";
}

export function WorkspaceSubnav({ slug, activeTab }: WorkspaceSubnavProps) {
  const baseClass = "border-b-2 pb-3 text-sm font-medium transition";
  const activeClass = "border-zinc-900 text-zinc-900 dark:border-zinc-100 dark:text-zinc-100";
  const inactiveClass =
    "border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100";

  return (
    <nav
      aria-label="Workspace navigation"
      className="mt-6 flex gap-6 border-b border-zinc-200 dark:border-zinc-800"
    >
      <Link
        href={`/workspaces/${slug}`}
        className={`${baseClass} ${activeTab === "boards" ? activeClass : inactiveClass}`}
      >
        Boards
      </Link>
      <Link
        href={`/workspaces/${slug}/members`}
        className={`${baseClass} ${activeTab === "members" ? activeClass : inactiveClass}`}
      >
        Members &amp; Settings
      </Link>
    </nav>
  );
}
