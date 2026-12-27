# Project Progress

> Keep this file short (15–25 lines). Read it at the start of every new chat; update it after every milestone.

## Current Status

- **Active Phase:** Phase 6 Completed — CI badge added to `README.md`; `db:push`, `db:seed`, and Live Demo URL awaiting `.env.local` and Vercel URL
- **Last Verified:** `npm run verify` exited `0` (Prettier, ESLint, `next typegen && tsc --noEmit`, Vitest 73/73, `next build`, Playwright 17/17)

## Completed

- **Phase 0:** Scaffolded Next.js App Router + TypeScript (`strict: true`) + Tailwind CSS, `AGENTS.md`, Prettier, ESLint, Vitest, Playwright, starter RBAC, and `e2e/home.spec.ts`.
- **Phase 1:** Drizzle schema (`src/db/schema.ts`), initial migration, idempotent RLS (`supabase/rls.sql`), lazy env/DB helpers, Supabase SSR + `src/proxy.ts`, Auth actions/pages.
- **Phase 2:** RBAC (`permissions.ts`, `workspaces/rbac.ts`), Zod schemas, Drizzle queries & Server Actions for Workspaces, Boards, and Members.
- **Phase 3:** `@dnd-kit` + `fractional-indexing` ordering, Kanban Server Actions, and optimistic `KanbanBoard` / `KanbanColumn` / `KanbanCard` + `e2e/kanban.spec.ts`.
- **Phase 4:** URL-synced filters (`BoardFilterBar`), shortcuts (`C`, `/`, `Esc`), `TaskDetailDrawer`, and Comments CRUD with server-side RBAC/IDOR guards.
- **Phase 5:** Shared seed (`npm run db:seed`), `KanbanBoardAdapter` + `localStorage` `/demo` sandbox with live RBAC/board switching, `public/demo.gif`, and `README.md`.
- **Phase 6:** GitHub Actions CI (`.github/workflows/ci.yml`), LF/engine config, RLS privilege/column hardening, serverless DB pool tuning, sleeping-Supabase proxy/error recovery, and duplicate-position drag guard.

## Key Decisions

- `$0` budget only (Next.js + Supabase free tier + Drizzle ORM + Vercel Hobby + GitHub Actions).
- `npm run verify` runs the exact CI pipeline locally (`verify:fast` + `build` + `test:e2e`).
