# Project Rules: Mini Kanban Portfolio ($0)

## Goal & $0 Stack Constraints

- Build a minimal, production-quality **Mini Kanban Workspace** (Trello/Linear style) for portfolio using **$0 open-source / free-tier** tools only:
  - **Framework:** Next.js (App Router), TypeScript (`strict: true`), Tailwind CSS
  - **Database & Auth:** Supabase (PostgreSQL + Auth + RLS) + Drizzle ORM (or Prisma)
  - **Drag & Drop / State:** `@dnd-kit/core`, `@dnd-kit/sortable`, `fractional-indexing`, TanStack Query / Server Actions + Optimistic UI
  - **Validation:** Zod
  - **Hosting:** Vercel free tier (no paid services, no billing enabled)

## The 5 "Constrain It" Rules (Mandatory)

1. **Unit Tests (`npm run test:unit` — Vitest):** Every business-logic helper, RBAC permission check, ordering/fractional-indexing function, and Zod schema must have unit tests in `src/**/*.test.ts`.
2. **Linting & Typecheck (`npm run lint` & `npm run typecheck`):** Zero ESLint errors or warnings, strict TypeScript, no `any` escapes.
3. **Formatting (`npm run format:check` / `npm run format` — Prettier):** All source, config, and markdown files must pass Prettier formatting.
4. **End-to-End Tests (`npm run test:e2e` — Playwright):** Every user-facing flow must have E2E coverage in `e2e/*.spec.ts` with zero uncaught `pageerror`s.
5. **Loop Until It Passes (`npm run verify`):** Before reporting any task complete, you MUST run `npm run verify` and fix every failure in a loop until all 5 gates exit with code `0`.

## Kanban Architectural Guardrails

- **Workspace Isolation (Prevent IDOR):** Every Server Action and API route must verify `user_id` membership and `role` in `workspace_members` on the server (never rely on hiding UI buttons) and back it with Supabase RLS.
- **Drag-and-Drop Ordering:** Use `fractional-indexing` so moving a card updates a single row, with Optimistic UI and rollback + error feedback if the server request fails.
- **URL Search Params Filters:** Sync board search and filters (`status`, `priority`, `assignee`, `q`) to URL query parameters.
- **Simplicity:** Keep UI and architecture minimal; avoid scope creep or over-engineering.

## Session Continuity (Memory-in-Repo)

- At the start of any new chat or phase, read `docs/PROGRESS.md` first (and `docs/PLAN.md` if full schema/roadmap context is needed) before proposing or editing code.
- After completing any milestone (and passing `npm run verify`), update `docs/PROGRESS.md` so the next chat can resume immediately without re-reading old chat history.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
