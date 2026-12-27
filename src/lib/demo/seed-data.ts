import { z } from "zod";
import type {
  NewBoard,
  NewColumn,
  NewComment,
  NewTask,
  NewWorkspace,
  NewWorkspaceMember,
} from "@/db/schema";
import type { Locale } from "@/lib/i18n/types";
import { getNextPosition } from "@/lib/kanban/ordering";
import type {
  BoardColumnData,
  BoardMemberOption,
  BoardTaskItem,
  TaskCommentItem,
  TaskPriority,
} from "@/lib/kanban/types";

export const DEMO_WORKSPACE_ID = "10000000-0000-4000-8000-000000000001";
export const DEMO_WORKSPACE_NAME = "ភ្នំពេញ ឌីជីថល";
export const DEMO_WORKSPACE_NAME_EN = "Phnom Penh Digital";
export const DEMO_WORKSPACE_SLUG = "phnom-penh-digital";

export const DEMO_MEMBERS: readonly BoardMemberOption[] = [
  {
    userId: "20000000-0000-4000-8000-000000000001",
    email: "sokha@ppdigital.kh",
    role: "owner",
  },
  {
    userId: "20000000-0000-4000-8000-000000000002",
    email: "dara@ppdigital.kh",
    role: "admin",
  },
  {
    userId: "20000000-0000-4000-8000-000000000003",
    email: "bopha@ppdigital.kh",
    role: "member",
  },
  {
    userId: "20000000-0000-4000-8000-000000000004",
    email: "visal@ppdigital.kh",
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

interface LocalizedText {
  km: string;
  en: string;
}

interface SeedTaskTemplate {
  id: string;
  title: LocalizedText;
  description: { km: string; en: string } | null;
  priority: TaskPriority;
  assigneeId: string | null;
  dueDate: string | null;
}

interface SeedColumnTemplate {
  id: string;
  name: LocalizedText;
  tasks: readonly SeedTaskTemplate[];
}

interface SeedBoardTemplate {
  id: string;
  title: LocalizedText;
  columns: readonly SeedColumnTemplate[];
}

const DEMO_BOARD_TEMPLATES: readonly SeedBoardTemplate[] = [
  {
    id: "30000000-0000-4000-8000-000000000001",
    title: {
      km: "ផែនការផលិតផល",
      en: "Product Roadmap",
    },
    columns: [
      {
        id: "40000000-0000-4000-8000-000000000001",
        name: { km: "រង់ចាំធ្វើ", en: "Backlog" },
        tasks: [
          {
            id: "50000000-0000-4000-8000-000000000001",
            title: {
              km: "ភ្ជាប់ប្រព័ន្ធទូទាត់ ABA PayWay & KHQR",
              en: "Integrate ABA PayWay & KHQR checkout",
            },
            description: {
              km: "ផ្ទៀងផ្ទាត់ Webhook callback និងបង្កើត QR សម្រាប់អតិថិជនទូទាត់តាមធនាគារក្នុងស្រុក។",
              en: "Verify webhook signature callbacks and generate dynamic KHQR codes for local bank payments.",
            },
            priority: "urgent",
            assigneeId: DEMO_MEMBERS[0].userId,
            dueDate: "2026-05-12T00:00:00.000Z",
          },
          {
            id: "50000000-0000-4000-8000-000000000002",
            title: {
              km: "បន្ថែមការនាំចេញរបាយការណ៍ CSV ប្រចាំសប្ដាហ៍",
              en: "Add CSV export for sprint retrospective",
            },
            description: {
              km: "អនុញ្ញាតឱ្យអ្នកគ្រប់គ្រងទាញយកទិន្នន័យការងារតាមតម្រងដោយឥតគិតថ្លៃ។",
              en: "Allow admins to export filtered tasks without adding paid dependencies.",
            },
            priority: "low",
            assigneeId: null,
            dueDate: null,
          },
          {
            id: "50000000-0000-4000-8000-000000000003",
            title: {
              km: "សវនកម្មសុវត្ថិភាព RLS និងការបែងចែក Workspace",
              en: "Audit RLS policies for workspace isolation",
            },
            description: {
              km: "ពិនិត្យការការពារ IDOR ឆ្លងកន្លែងធ្វើការលើ boards, columns, tasks និង comments។",
              en: "Verify cross-workspace IDOR protections on boards, columns, tasks, and comments.",
            },
            priority: "medium",
            assigneeId: DEMO_MEMBERS[2].userId,
            dueDate: "2026-05-20T00:00:00.000Z",
          },
        ],
      },
      {
        id: "40000000-0000-4000-8000-000000000002",
        name: { km: "កំពុងអនុវត្ត", en: "In Progress" },
        tasks: [
          {
            id: "50000000-0000-4000-8000-000000000004",
            title: {
              km: "បង្កើត Telegram Bot ជូនដំណឹងការបញ្ជាទិញ",
              en: "Build Telegram Bot order alerts",
            },
            description: {
              km: "ផ្ញើសារជូនដំណឹងទៅក្រុមលក់នៅភ្នំពេញភ្លាមៗ ពេលមានការបញ្ជាទិញថ្មី។",
              en: "Send instant order notifications to the Phnom Penh sales channel when checkout completes.",
            },
            priority: "high",
            assigneeId: DEMO_MEMBERS[1].userId,
            dueDate: "2026-05-10T00:00:00.000Z",
          },
          {
            id: "50000000-0000-4000-8000-000000000005",
            title: {
              km: "ភ្ជាប់តម្រងស្វែងរកទៅ URL Query Params",
              en: "Sync board filters with URL query params",
            },
            description: {
              km: "រក្សាទុក q, status, priority និង assignee ក្នុង URLSearchParams ដើម្បីងាយស្រួលចែករំលែក។",
              en: "Persist q, status, priority, and assignee in URLSearchParams for shareable views.",
            },
            priority: "medium",
            assigneeId: DEMO_MEMBERS[2].userId,
            dueDate: "2026-05-14T00:00:00.000Z",
          },
        ],
      },
      {
        id: "40000000-0000-4000-8000-000000000003",
        name: { km: "កំពុងត្រួតពិនិត្យ", en: "In Review" },
        tasks: [
          {
            id: "50000000-0000-4000-8000-000000000006",
            title: {
              km: "ផ្លូវកាត់ Keyboard (C, /, Esc) និងផ្ទាំងបង្កើតរហ័ស",
              en: "Keyboard shortcuts (C, /, Esc) and quick create modal",
            },
            description: {
              km: "មិនដំណើរការផ្លូវកាត់ពេលកំពុងវាយអក្សរក្នុងប្រអប់បញ្ចូលទិន្នន័យ។",
              en: "Ignore shortcuts when typing in inputs or textareas.",
            },
            priority: "high",
            assigneeId: DEMO_MEMBERS[0].userId,
            dueDate: "2026-05-08T00:00:00.000Z",
          },
          {
            id: "50000000-0000-4000-8000-000000000007",
            title: {
              km: "ពិនិត្យសិទ្ធិអ្នកមើល (Viewer) ក្នុងផ្ទាំងព័ត៌មានលម្អិត",
              en: "Review viewer read-only drawer permissions",
            },
            description: {
              km: "ធានាថា Viewer អាចមើលព័ត៌មានលម្អិត និងមតិយោបល់ដោយមិនអាចកែប្រែទិន្នន័យបាន។",
              en: "Ensure viewers can inspect details and comments without write controls.",
            },
            priority: "medium",
            assigneeId: null,
            dueDate: null,
          },
        ],
      },
      {
        id: "40000000-0000-4000-8000-000000000004",
        name: { km: "បានបញ្ចប់", en: "Done" },
        tasks: [
          {
            id: "50000000-0000-4000-8000-000000000008",
            title: {
              km: "រៀបចំ Next.js App Router + Drizzle Schema + ភាសាខ្មែរ",
              en: "Bootstrap Next.js App Router + Drizzle schema",
            },
            description: {
              km: "ដំឡើង TypeScript strict, ESLint, Prettier, Vitest, Playwright និង Kantumruy Pro។",
              en: "Configured strict TypeScript, ESLint, Prettier, Vitest, Playwright, and Kantumruy Pro.",
            },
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
    title: {
      km: "ប្រតិបត្តិការ និងប្រព័ន្ធ",
      en: "Platform Operations",
    },
    columns: [
      {
        id: "40000000-0000-4000-8000-000000000005",
        name: { km: "ត្រូវពិនិត្យ", en: "To Triage" },
        tasks: [
          {
            id: "50000000-0000-4000-8000-000000000009",
            title: {
              km: "កំណត់ Supabase Singapore Transaction Pooler សម្រាប់ Vercel",
              en: "Configure Supabase Singapore Transaction Pooler for Vercel",
            },
            description: {
              km: "កំណត់ prepare: false ក្នុង postgres.js ដើម្បីឱ្យត្រូវគ្នានឹង PgBouncer។",
              en: "Set prepare: false in postgres.js for PgBouncer compatibility.",
            },
            priority: "urgent",
            assigneeId: DEMO_MEMBERS[1].userId,
            dueDate: "2026-05-11T00:00:00.000Z",
          },
        ],
      },
      {
        id: "40000000-0000-4000-8000-000000000006",
        name: { km: "កំពុងដោះស្រាយ", en: "Active" },
        tasks: [
          {
            id: "50000000-0000-4000-8000-000000000010",
            title: {
              km: "បង្កើនល្បឿនលើទូរស័ព្ទ និងតេស្ត Playwright Zero-PageError",
              en: "Optimize mobile performance & Playwright zero-pageerror checks",
            },
            description: {
              km: "ផ្ទៀងផ្ទាត់រាល់ទំព័រទាំងអស់ដំណើរការដោយគ្មាន Error លើ Chrome និងទូរស័ព្ទ។",
              en: "Verify every route fails fast on uncaught client exceptions across desktop and mobile.",
            },
            priority: "high",
            assigneeId: DEMO_MEMBERS[2].userId,
            dueDate: "2026-05-13T00:00:00.000Z",
          },
        ],
      },
      {
        id: "40000000-0000-4000-8000-000000000007",
        name: { km: "ដោះស្រាយរួច", en: "Resolved" },
        tasks: [
          {
            id: "50000000-0000-4000-8000-000000000011",
            title: {
              km: "បើកប្រើ Lazy DATABASE_URL ពេល Runtime",
              en: "Lazy-initialize DATABASE_URL at runtime",
            },
            description: {
              km: "ការពារកុំឱ្យ next build បរាជ័យពេលមិនទាន់មាន env vars នៅពេល build។",
              en: "Prevents next build from failing when env vars are absent at build time.",
            },
            priority: "low",
            assigneeId: DEMO_MEMBERS[0].userId,
            dueDate: "2026-05-02T00:00:00.000Z",
          },
        ],
      },
    ],
  },
];

interface SeedCommentTemplate {
  id: string;
  taskId: string;
  authorId: string;
  authorEmail: string | null;
  body: LocalizedText;
  createdAt: string;
}

const DEMO_COMMENTS_SEED: readonly SeedCommentTemplate[] = [
  {
    id: "60000000-0000-4000-8000-000000000001",
    taskId: "50000000-0000-4000-8000-000000000001",
    authorId: DEMO_MEMBERS[0].userId,
    authorEmail: DEMO_MEMBERS[0].email,
    body: {
      km: "បានសាកល្បង KHQR Sandbox ជាមួយ ABA PayWay រួចរាល់ និងផ្ទៀងផ្ទាត់ Webhook ត្រឹមត្រូវ។",
      en: "Tested KHQR sandbox flow with ABA PayWay and verified webhook signatures.",
    },
    createdAt: "2026-05-03T09:15:00.000Z",
  },
  {
    id: "60000000-0000-4000-8000-000000000002",
    taskId: "50000000-0000-4000-8000-000000000001",
    authorId: DEMO_MEMBERS[1].userId,
    authorEmail: DEMO_MEMBERS[1].email,
    body: {
      km: "បានបន្ថែម Unit Test សម្រាប់ពិនិត្យការទូទាត់ជោគជ័យ និងការបរាជ័យរួចហើយ។",
      en: "Added Vitest checks for payment success and callback rollback paths.",
    },
    createdAt: "2026-05-03T11:30:00.000Z",
  },
  {
    id: "60000000-0000-4000-8000-000000000003",
    taskId: "50000000-0000-4000-8000-000000000004",
    authorId: DEMO_MEMBERS[2].userId,
    authorEmail: DEMO_MEMBERS[2].email,
    body: {
      km: "សារ Telegram ផ្ញើចេញក្រោម ១ វិនាទី ជាមួយលេខវិក្កយបត្រ និងទីតាំងដឹកជញ្ជូននៅភ្នំពេញ។",
      en: "Telegram alert delivers under 1 second with invoice ID and Phnom Penh delivery zone.",
    },
    createdAt: "2026-05-04T14:20:00.000Z",
  },
  {
    id: "60000000-0000-4000-8000-000000000004",
    taskId: "50000000-0000-4000-8000-000000000006",
    authorId: DEMO_MEMBERS[0].userId,
    authorEmail: DEMO_MEMBERS[0].email,
    body: {
      km: "បានតេស្តលំដាប់បិទ Esc៖ ផ្ទាំងលម្អិត -> ផ្ទាំងបង្កើតរហ័ស -> ទម្រង់ជួរឈរ។",
      en: "Tested Esc closing order: drawer -> quick create -> inline column form.",
    },
    createdAt: "2026-05-05T08:45:00.000Z",
  },
  {
    id: "60000000-0000-4000-8000-000000000005",
    taskId: "50000000-0000-4000-8000-000000000006",
    authorId: DEMO_MEMBERS[1].userId,
    authorEmail: DEMO_MEMBERS[1].email,
    body: {
      km: "ស្អាត និងងាយស្រួលប្រើជាមួយ aria-modal និងការចុច Escape។",
      en: "Looks clean and accessible with aria-modal and Escape handling.",
    },
    createdAt: "2026-05-05T10:05:00.000Z",
  },
  {
    id: "60000000-0000-4000-8000-000000000006",
    taskId: "50000000-0000-4000-8000-000000000009",
    authorId: DEMO_MEMBERS[1].userId,
    authorEmail: DEMO_MEMBERS[1].email,
    body: {
      km: "បានផ្ទៀងផ្ទាត់ Port 6543 Transaction Pooler (Singapore) ជាមួយ prepare: false។",
      en: "Port 6543 Singapore Transaction Pooler verified with prepare: false.",
    },
    createdAt: "2026-05-05T16:00:00.000Z",
  },
];

/**
 * Builds a fresh deep copy of the deterministic demo workspace state.
 * All fractional-indexing positions are generated sequentially in ascending ASCII order.
 */
export function createDemoWorkspaceState(locale: Locale = "km"): DemoWorkspaceState {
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
          title: taskTemplate.title[locale],
          description: taskTemplate.description ? taskTemplate.description[locale] : null,
          priority: taskTemplate.priority,
          position: taskPosition,
          assigneeId: taskTemplate.assigneeId,
          dueDate: taskTemplate.dueDate,
        };
      });

      return {
        id: colTemplate.id,
        boardId: boardTemplate.id,
        name: colTemplate.name[locale],
        position: colPosition,
        tasks,
      };
    });

    return {
      id: boardTemplate.id,
      workspaceId: DEMO_WORKSPACE_ID,
      title: boardTemplate.title[locale],
      columns,
    };
  });

  const commentsByTaskId: Record<string, TaskCommentItem[]> = {};
  for (const comment of DEMO_COMMENTS_SEED) {
    const existing = commentsByTaskId[comment.taskId] ?? [];
    existing.push({
      id: comment.id,
      taskId: comment.taskId,
      authorId: comment.authorId,
      authorEmail: comment.authorEmail,
      body: comment.body[locale],
      createdAt: comment.createdAt,
    });
    commentsByTaskId[comment.taskId] = existing;
  }

  return {
    version: 1,
    workspace: {
      id: DEMO_WORKSPACE_ID,
      name: locale === "km" ? DEMO_WORKSPACE_NAME : DEMO_WORKSPACE_NAME_EN,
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
  const demo = createDemoWorkspaceState("km");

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
