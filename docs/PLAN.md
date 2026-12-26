# Mini Kanban Workspace — Master Plan ($0 Portfolio)

## 1. Goal & $0 Tech Stack

Build a minimal, production-quality **Mini Kanban Workspace** (Trello / Linear style) using **$0 open-source / free-tier** tools only:

- **Framework & UI:** Next.js (App Router), TypeScript (`strict: true`), Tailwind CSS, shadcn/ui (minimal)
- **Drag-and-Drop & Ordering:** `@dnd-kit/core`, `@dnd-kit/sortable`, `fractional-indexing`
- **State & Sync:** TanStack Query (or Server Actions + `useOptimistic`) + Zustand (UI/modal state)
- **Database & Auth:** Supabase (PostgreSQL + Auth + RLS) + Drizzle ORM
- **Validation:** Zod
- **Quality Gates ("Constrain It"):** Vitest (`test:unit`), ESLint + `tsc --noEmit`, Prettier, Playwright (`test:e2e`), `npm run verify`
- **Hosting:** Vercel free tier

## 2. Database Schema (PostgreSQL)

6 core tables:

1. `workspaces` (`id`, `name`, `slug` unique, `created_by`, `created_at`)
2. `workspace_members` (`workspace_id`, `user_id`, `role` in `owner | admin | member | viewer`, `joined_at`, PK `(workspace_id, user_id)`)
3. `boards` (`id`, `workspace_id`, `title`, `created_at`)
4. `columns` (`id`, `board_id`, `name`, `position` fractional index string)
5. `tasks` (`id`, `board_id`, `column_id`, `title`, `description`, `priority` in `low | medium | high | urgent`, `position`, `assignee_id`, `due_date`, `created_by`, `created_at`, `updated_at`)
6. `comments` (`id`, `task_id`, `author_id`, `body`, `created_at`)

Key indexes: `(board_id, column_id, position)`, `(board_id, priority, assignee_id)`, `(task_id, created_at)`.

## 3. RBAC Matrix

| Action                         | Owner | Admin                | Member | Viewer |
| ------------------------------ | ----- | -------------------- | ------ | ------ |
| View Board, Task & Comment     | Yes   | Yes                  | Yes    | Yes    |
| Add Comment on Task            | Yes   | Yes                  | Yes    | No     |
| Create / Edit / Drag Task      | Yes   | Yes                  | Yes    | No     |
| Create / Delete Column / Board | Yes   | Yes                  | No     | No     |
| Invite / Remove / Change Role  | Yes   | Yes (except `owner`) | No     | No     |
| Delete Workspace               | Yes   | No                   | No     | No     |

## 4. Key Technical Guardrails

- **Workspace Isolation (Prevent IDOR):** Verify `user_id` membership and `role` in `workspace_members` on the server for every Server Action / API route, backed by Supabase RLS.
- **Drag-and-Drop + Optimistic UI:** Use `fractional-indexing` so moving a card updates a single row; apply Optimistic UI with rollback + error toast on server failure.
- **URL Search Params Filters:** Sync `status` (column), `priority`, `assignee`, and `q` to URL query parameters.
- **Scope Discipline:** Keep UI minimal (keyboard shortcuts `C`, `/`, `Esc`; loading skeletons; empty states). No real-time multiplayer chat or paid services.

## 5. Roadmap (Phases 0–5)

- **Phase 0 (Done):** Next.js scaffold, `AGENTS.md`, "Constrain It" 5-rule verification harness (`npm run verify`).
- **Phase 1:** Supabase PostgreSQL schema (Drizzle ORM), RLS policies, Auth (Login / Register + protected routes).
- **Phase 2:** Workspace switcher, Board CRUD, Member invite/role management, server-side RBAC enforcement.
- **Phase 3:** Drag-and-drop columns/cards (`@dnd-kit` + `fractional-indexing`) with Optimistic UI & rollback.
- **Phase 4:** Task detail modal/drawer, Comments CRUD, URL-synced search & multi-filters, keyboard shortcuts (`C`, `/`, `Esc`).
- **Phase 5:** Seed data script, `"Try Demo Workspace"` mode, README with architecture + demo GIF, Vercel `$0` deploy.
- **Phase 6:** GitHub Actions CI/CD quality gate (`.github/workflows/ci.yml`), cross-OS LF enforcement, RLS privilege/column integrity hardening, serverless DB pool tuning, and sleeping-Supabase free-tier resilience.
