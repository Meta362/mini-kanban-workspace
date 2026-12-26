import { z } from "zod";
import type {
  NewBoard,
  NewColumn,
  NewComment,
  NewTask,
  NewWorkspace,
  NewWorkspaceMember,
} from "@/db/schema";
import { getNextPosition } from "@/lib/kanban/ordering";
import type {
  BoardColumnData,
  BoardMemberOption,
  BoardTaskItem,
  TaskCommentItem,
  TaskPriority,
} from "@/lib/kanban/types";

export const DEMO_WORKSPACE_ID = "10000000-0000-4000-8000-000000000001";
export const DEMO_WORKSPACE_NAME = "Acme Product";
export const DEMO_WORKSPACE_SLUG = "acme-product";

export const DEMO_MEMBERS: readonly BoardMemberOption[] = [
  {
    userId: "20000000-0000-4000-8000-000000000001",
    email: "alex@acme.dev",
    role: "owner",
  },
  {
    userId: "20000000-0000-4000-8000-000000000002",
    email: "maya@acme.dev",
    role: "admin",
  },
  {
    userId: "20000000-0000-4000-8000-000000000003",
    email: "liam@acme.dev",
    role: "member",
  },
  {
    userId: "20000000-0000-4000-8000-000000000004",
    email: "sofia@acme.dev",
    role: "viewer",
  },
] as const;

export interface DemoBoardData {
  id: string;
  workspaceId: string;
  title: string;
  columns: BoardColumnData[];
}

export interface DemoWorkspaceState {
  version: 1;
  workspace: {
    id: string;
    name: string;
    slug: string;
  };
  members: BoardMemberOption[];
  boards: DemoBoardData[];
  commentsByTaskId: Record<string, TaskCommentItem[]>;
}

interface SeedTaskTemplate {
  id: string;
  title: string;
  description: string | null;
  priority: TaskPriority;
  assigneeId: string | null;
  dueDate: string | null;
}

interface SeedColumnTemplate {
  id: string;
  name: string;
  tasks: readonly SeedTaskTemplate[];
}

interface SeedBoardTemplate {
  id: string;
  title: string;
  columns: readonly SeedColumnTemplate[];
}

const DEMO_BOARD_TEMPLATES: readonly SeedBoardTemplate[] = [
  {
    id: "30000000-0000-4000-8000-000000000001",
    title: "Product Roadmap",
    columns: [
      {
        id: "40000000-0000-4000-8000-000000000001",
        name: "Backlog",
        tasks: [
          {
            id: "50000000-0000-4000-8000-000000000001",
            title: "Audit RLS policies for workspace isolation",
            description:
              "Verify cross-workspace IDOR protections on boards, columns, tasks, and comments.",
            priority: "urgent",
            assigneeId: DEMO_MEMBERS[0].userId,
            dueDate: "2026-05-12T00:00:00.000Z",
          },
          {
            id: "50000000-0000-4000-8000-000000000002",
            title: "Add CSV export for sprint retrospective",
            description: "Allow admins to export filtered tasks without adding paid dependencies.",
            priority: "low",
            assigneeId: null,
            dueDate: null,
          },
          {
            id: "50000000-0000-4000-8000-000000000003",
            title: "Document fractional-indexing edge cases",
            description: "Add notes on ASCII sort ordering vs localeCompare in README.",
            priority: "medium",
            assigneeId: DEMO_MEMBERS[2].userId,
            dueDate: "2026-05-20T00:00:00.000Z",
          },
        ],
      },
      {
        id: "40000000-0000-4000-8000-000000000002",
        name: "In Progress",
        tasks: [
          {
            id: "50000000-0000-4000-8000-000000000004",
            title: "Implement optimistic drag-and-drop rollback",
            description:
              "Snap card back to previous column and show error banner if server action fails.",
            priority: "high",
            assigneeId: DEMO_MEMBERS[1].userId,
            dueDate: "2026-05-10T00:00:00.000Z",
          },
          {
            id: "50000000-0000-4000-8000-000000000005",
            title: "Sync board filters with URL query params",
            description: "Persist q, status, priority, and assignee in URLSearchParams.",
            priority: "medium",
            assigneeId: DEMO_MEMBERS[2].userId,
            dueDate: "2026-05-14T00:00:00.000Z",
          },
        ],
      },
      {
        id: "40000000-0000-4000-8000-000000000003",
        name: "In Review",
        tasks: [
          {
            id: "50000000-0000-4000-8000-000000000006",
            title: "Keyboard shortcuts (C, /, Esc) and quick create modal",
            description: "Ignore shortcuts when typing in inputs or textareas.",
            priority: "high",
            assigneeId: DEMO_MEMBERS[0].userId,
            dueDate: "2026-05-08T00:00:00.000Z",
          },
          {
            id: "50000000-0000-4000-8000-000000000007",
            title: "Review viewer read-only drawer permissions",
            description: "Ensure viewers can inspect details and comments without write controls.",
            priority: "medium",
            assigneeId: null,
            dueDate: null,
          },
        ],
      },
      {
        id: "40000000-0000-4000-8000-000000000004",
        name: "Done",
        tasks: [
          {
            id: "50000000-0000-4000-8000-000000000008",
            title: "Bootstrap Next.js App Router + Drizzle schema",
            description: "Configured strict TypeScript, ESLint, Prettier, Vitest, and Playwright.",
            priority: "medium",
            assigneeId: DEMO_MEMBERS[0].userId,
            dueDate: "2026-05-01T00:00:00.000Z",
          },
        ],
      },
    ],
  },
  {
    id: "30000000-0000-4000-8000-000000000002",
    title: "Platform Reliability",
    columns: [
      {
        id: "40000000-0000-4000-8000-000000000005",
        name: "To Triage",
        tasks: [
          {
            id: "50000000-0000-4000-8000-000000000009",
            title: "Configure Supabase Transaction Pooler for Vercel",
            description: "Set prepare: false in postgres.js for PgBouncer compatibility.",
            priority: "urgent",
            assigneeId: DEMO_MEMBERS[1].userId,
            dueDate: "2026-05-11T00:00:00.000Z",
          },
        ],
      },
      {
        id: "40000000-0000-4000-8000-000000000006",
        name: "Active",
        tasks: [
          {
            id: "50000000-0000-4000-8000-000000000010",
            title: "Add Playwright zero-pageerror assertions",
            description: "Verify every route fails fast on uncaught client exceptions.",
            priority: "high",
            assigneeId: DEMO_MEMBERS[2].userId,
            dueDate: "2026-05-13T00:00:00.000Z",
          },
        ],
      },
      {
        id: "40000000-0000-4000-8000-000000000007",
        name: "Resolved",
        tasks: [
          {
            id: "50000000-0000-4000-8000-000000000011",
            title: "Lazy-initialize DATABASE_URL at runtime",
            description: "Prevents next build from failing when env vars are absent at build time.",
            priority: "low",
            assigneeId: DEMO_MEMBERS[0].userId,
            dueDate: "2026-05-02T00:00:00.000Z",
          },
        ],
      },
    ],
  },
];

const DEMO_COMMENTS_SEED: readonly TaskCommentItem[] = [
  {
    id: "60000000-0000-4000-8000-000000000001",
    taskId: "50000000-0000-4000-8000-000000000001",
    authorId: DEMO_MEMBERS[0].userId,
    authorEmail: DEMO_MEMBERS[0].email,
    body: "Confirmed SECURITY DEFINER helpers prevent recursive RLS lookups.",
    createdAt: "2026-05-03T09:15:00.000Z",
  },
  {
    id: "60000000-0000-4000-8000-000000000002",
    taskId: "50000000-0000-4000-8000-000000000001",
    authorId: DEMO_MEMBERS[1].userId,
    authorEmail: DEMO_MEMBERS[1].email,
    body: "Added Vitest RBAC checks for cross-workspace IDOR attempts.",
    createdAt: "2026-05-03T11:30:00.000Z",
  },
  {
    id: "60000000-0000-4000-8000-000000000003",
    taskId: "50000000-0000-4000-8000-000000000004",
    authorId: DEMO_MEMBERS[2].userId,
    authorEmail: DEMO_MEMBERS[2].email,
    body: "Single-row fractional-indexing update keeps drag latency minimal.",
    createdAt: "2026-05-04T14:20:00.000Z",
  },
  {
    id: "60000000-0000-4000-8000-000000000004",
    taskId: "50000000-0000-4000-8000-000000000006",
    authorId: DEMO_MEMBERS[0].userId,
    authorEmail: DEMO_MEMBERS[0].email,
    body: "Tested Esc closing order: drawer -> quick create -> inline column form.",
    createdAt: "2026-05-05T08:45:00.000Z",
  },
  {
    id: "60000000-0000-4000-8000-000000000005",
    taskId: "50000000-0000-4000-8000-000000000006",
    authorId: DEMO_MEMBERS[1].userId,
    authorEmail: DEMO_MEMBERS[1].email,
    body: "Looks clean and accessible with aria-modal and Escape handling.",
    createdAt: "2026-05-05T10:05:00.000Z",
  },
  {
    id: "60000000-0000-4000-8000-000000000006",
    taskId: "50000000-0000-4000-8000-000000000009",
    authorId: DEMO_MEMBERS[1].userId,
    authorEmail: DEMO_MEMBERS[1].email,
    body: "Port 6543 Transaction Pooler verified with prepare: false.",
    createdAt: "2026-05-05T16:00:00.000Z",
  },
];

/**
 * Builds a fresh deep copy of the deterministic demo workspace state.
 * All fractional-indexing positions are generated sequentially in ascending ASCII order.
 */
export function createDemoWorkspaceState(): DemoWorkspaceState {
  const boards: DemoBoardData[] = DEMO_BOARD_TEMPLATES.map((boardTemplate) => {
    const colPositions: string[] = [];
    const columns: BoardColumnData[] = boardTemplate.columns.map((colTemplate) => {
      const colPosition = getNextPosition(colPositions);
      colPositions.push(colPosition);

      const taskPositions: string[] = [];
      const tasks: BoardTaskItem[] = colTemplate.tasks.map((taskTemplate) => {
        const taskPosition = getNextPosition(taskPositions);
        taskPositions.push(taskPosition);

        return {
          id: taskTemplate.id,
          boardId: boardTemplate.id,
          columnId: colTemplate.id,
          title: taskTemplate.title,
          description: taskTemplate.description,
          priority: taskTemplate.priority,
          position: taskPosition,
          assigneeId: taskTemplate.assigneeId,
          dueDate: taskTemplate.dueDate,
        };
      });

      return {
        id: colTemplate.id,
        boardId: boardTemplate.id,
        name: colTemplate.name,
        position: colPosition,
        tasks,
      };
    });

    return {
      id: boardTemplate.id,
      workspaceId: DEMO_WORKSPACE_ID,
      title: boardTemplate.title,
      columns,
    };
  });

  const commentsByTaskId: Record<string, TaskCommentItem[]> = {};
  for (const comment of DEMO_COMMENTS_SEED) {
    const existing = commentsByTaskId[comment.taskId] ?? [];
    existing.push({ ...comment });
    commentsByTaskId[comment.taskId] = existing;
  }

  return {
    version: 1,
    workspace: {
      id: DEMO_WORKSPACE_ID,
      name: DEMO_WORKSPACE_NAME,
      slug: DEMO_WORKSPACE_SLUG,
    },
    members: DEMO_MEMBERS.map((member) => ({ ...member })),
    boards,
    commentsByTaskId,
  };
}

export interface DatabaseSeedPayload {
  workspace: NewWorkspace;
  member: NewWorkspaceMember;
  boards: NewBoard[];
  columns: NewColumn[];
  tasks: NewTask[];
  comments: NewComment[];
}

const uuidSchema = z.uuid("Owner user ID must be a valid UUID.");

/**
 * Builds insert-ready Drizzle rows for seeding PostgreSQL with a real Supabase user ID as owner.
 */
export function buildDatabaseSeedPayload(ownerUserId: string): DatabaseSeedPayload {
  const validOwnerId = uuidSchema.parse(ownerUserId);
  const demo = createDemoWorkspaceState();

  const workspace: NewWorkspace = {
    id: demo.workspace.id,
    name: demo.workspace.name,
    slug: demo.workspace.slug,
    createdBy: validOwnerId,
  };

  const member: NewWorkspaceMember = {
    workspaceId: demo.workspace.id,
    userId: validOwnerId,
    role: "owner",
  };

  const boards: NewBoard[] = [];
  const columns: NewColumn[] = [];
  const tasks: NewTask[] = [];
  const comments: NewComment[] = [];

  for (const board of demo.boards) {
    boards.push({
      id: board.id,
      workspaceId: demo.workspace.id,
      title: board.title,
    });

    for (const column of board.columns) {
      columns.push({
        id: column.id,
        boardId: board.id,
        name: column.name,
        position: column.position,
      });

      for (const task of column.tasks) {
        tasks.push({
          id: task.id,
          boardId: board.id,
          columnId: column.id,
          title: task.title,
          description: task.description,
          priority: task.priority,
          position: task.position,
          assigneeId: task.assigneeId ? validOwnerId : null,
          dueDate: task.dueDate ? new Date(task.dueDate) : null,
          createdBy: validOwnerId,
        });

        const taskComments = demo.commentsByTaskId[task.id] ?? [];
        for (const comment of taskComments) {
          comments.push({
            id: comment.id,
            taskId: task.id,
            authorId: validOwnerId,
            body: comment.body,
            createdAt: new Date(comment.createdAt),
          });
        }
      }
    }
  }

  return {
    workspace,
    member,
    boards,
    columns,
    tasks,
    comments,
  };
}

export const seedCliArgsSchema = z.object({
  help: z.boolean(),
  reset: z.boolean(),
  ownerUserId: z.uuid("Invalid --owner UUID.").optional(),
});

export type SeedCliArgs = z.infer<typeof seedCliArgsSchema>;

/**
 * Parses CLI flags for `src/db/seed.ts` (`--help`, `--reset`, `--owner=<uuid>`).
 */
export function parseSeedCliArgs(argv: readonly string[]): SeedCliArgs {
  let help = false;
  let reset = false;
  let ownerUserId: string | undefined;

  for (const arg of argv) {
    if (arg === "--help" || arg === "-h") {
      help = true;
    } else if (arg === "--reset") {
      reset = true;
    } else if (arg.startsWith("--owner=")) {
      ownerUserId = arg.slice("--owner=".length).trim();
    }
  }

  return seedCliArgsSchema.parse({ help, reset, ownerUserId });
}

const seedEnvSchema = z.object({
  ownerUserId: z.uuid("Invalid SEED_OWNER_USER_ID UUID.").optional(),
  ownerEmail: z.email("Invalid SEED_OWNER_EMAIL.").optional(),
});

/**
 * Validates optional `SEED_OWNER_USER_ID` and `SEED_OWNER_EMAIL` environment variables.
 */
export function resolveSeedEnvConfig(env: Record<string, string | undefined>): {
  ownerUserId?: string;
  ownerEmail?: string;
} {
  const rawUserId = env.SEED_OWNER_USER_ID?.trim() || undefined;
  const rawEmail = env.SEED_OWNER_EMAIL?.trim() || undefined;

  return seedEnvSchema.parse({
    ownerUserId: rawUserId,
    ownerEmail: rawEmail,
  });
}
