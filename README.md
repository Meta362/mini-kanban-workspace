# Mini Kanban Workspace

[![CI](https://github.com/Meta362/mini-kanban-workspace/actions/workflows/ci.yml/badge.svg)](https://github.com/Meta362/mini-kanban-workspace/actions/workflows/ci.yml)

- **Live App (Production):** https://mini-kanban-workspace.vercel.app
- **Instant Sandbox (No Sign-Up):** https://mini-kanban-workspace.vercel.app/demo

A minimal, production-quality **Trello / Linear-style Kanban Workspace** built with **$0 open-source and free-tier** tools (Next.js App Router, TypeScript, Tailwind CSS, Drizzle ORM, Supabase Auth + PostgreSQL RLS, and Vercel Hobby).

- **Try Demo Workspace (No Sign-Up Required):** Launch `/demo` from the landing page to test drag-and-drop, URL-synced filters, keyboard shortcuts (`C`, `/`, `Esc`), task detail editing, comments CRUD, and live RBAC role switching (`owner`, `admin`, `member`, `viewer`) persisted in `localStorage`.

![Mini Kanban Workspace Demo](./public/demo.gif)

---

## Key Features

- **Drag & Drop with Fractional Indexing:** Smooth card and column reordering via `@dnd-kit/core` + `@dnd-kit/sortable` + `fractional-indexing` (single-row DB updates, ASCII lexicographical sorting, optimistic UI with automatic rollback on server error).
- **Multi-Workspace & RBAC + RLS:** Workspaces, boards, member invitations, and 4 roles (`owner`, `admin`, `member`, `viewer`) enforced on both the server (Server Actions + IDOR checks) and database (Supabase Row-Level Security).
- **Task Detail Drawer & Comments:** Slide-over drawer for editing title, status, priority (`low`, `medium`, `high`, `urgent`), assignee, due date, description, and threaded task comments.
- **URL-Synced Search & Multi-Filters:** Filter by search query (`q`), status/column (`status`), priority (`priority`), and assignee (`assignee` including `unassigned`) synced to `URLSearchParams`.
- **Keyboard Shortcuts:** `C` (quick-create task modal), `/` (focus search), `Esc` (close drawer/modal/inline form).
- **Try Demo Workspace (`/demo`):** Instant browser sandbox powered by the same `KanbanBoard` UI, Zod schemas, and RBAC permission checks, backed by a `localStorage` adapter.

---

## Architecture

```mermaid
flowchart LR
  Browser["Browser UI (KanbanBoard / DemoWorkspaceClient)"]
  Proxy["Next.js Proxy Guard (src/proxy.ts)"]
  Actions["Server Actions + Zod + RBAC (src/lib/kanban, workspaces)"]
  DemoAdapter["Client Demo Adapter + localStorage (src/lib/demo)"]
  Drizzle["Drizzle ORM (src/db/schema.ts)"]
  Supabase["Supabase Auth + PostgreSQL + RLS (supabase/rls.sql)"]

  Browser -->|"Authenticated /workspaces/*"| Proxy
  Proxy --> Actions
  Actions --> Drizzle
  Drizzle --> Supabase
  Browser -->|"No-signup /demo sandbox"| DemoAdapter
```

### Data Model (PostgreSQL + Drizzle ORM)

6 core tables defined in `src/db/schema.ts`:

1. `workspaces` — `id`, `name`, `slug` (unique), `created_by`, `created_at`
2. `workspace_members` — `(workspace_id, user_id)` PK, `role` (`owner | admin | member | viewer`), `joined_at`
3. `boards` — `id`, `workspace_id`, `title`, `created_at`
4. `columns` — `id`, `board_id`, `name`, `position` (fractional-index string)
5. `tasks` — `id`, `board_id`, `column_id`, `title`, `description`, `priority`, `position`, `assignee_id`, `due_date`, `created_by`, `created_at`, `updated_at`
6. `comments` — `id`, `task_id`, `author_id`, `body`, `created_at`

### RBAC Permission Matrix

| Action                          | Owner | Admin                | Member | Viewer |
| ------------------------------- | ----- | -------------------- | ------ | ------ |
| View Board, Task & Comment      | Yes   | Yes                  | Yes    | Yes    |
| Add / Edit / Delete Own Comment | Yes   | Yes                  | Yes    | No     |
| Moderate Any Comment            | Yes   | Yes                  | No     | No     |
| Create / Edit / Drag Task       | Yes   | Yes                  | Yes    | No     |
| Create / Delete Column / Board  | Yes   | Yes                  | No     | No     |
| Invite / Remove / Change Role   | Yes   | Yes (except `owner`) | No     | No     |
| Delete Workspace                | Yes   | No                   | No     | No     |

### Why Fractional Indexing?

Instead of renumbering integer `order` columns across every card in a column on drag, `fractional-indexing` generates a lexicographical ASCII string between neighbors (`getPositionBetween(prev, next)`). Moving a card updates **one row** in PostgreSQL and sorts deterministically with strict ASCII comparison (`a < b`).

---

## $0 Tech Stack

| Layer         | Choice                                       | Cost |
| ------------- | -------------------------------------------- | ---- |
| Framework     | Next.js 16 (App Router), React 19, TS strict | $0   |
| Styling       | Tailwind CSS v4                              | $0   |
| Drag & Drop   | `@dnd-kit/core`, `@dnd-kit/sortable`         | $0   |
| Ordering      | `fractional-indexing`                        | $0   |
| Validation    | Zod v4                                       | $0   |
| Database/Auth | Supabase Free Tier (PostgreSQL + Auth + RLS) | $0   |
| ORM           | Drizzle ORM + `postgres`                     | $0   |
| Testing       | Vitest (unit) + Playwright (E2E)             | $0   |
| Hosting       | Vercel Hobby Free Tier                       | $0   |

---

## Local Development Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in:

- `NEXT_PUBLIC_SUPABASE_URL` — your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — your Supabase anon/publishable key
- `DATABASE_URL` — your Supabase Postgres connection string (Transaction Pooler port `6543` recommended)

> Note: You can run `npm run dev` and open `/demo` immediately even without Supabase configured.

### 3. Push schema & apply RLS policies

```bash
npm run db:push
```

Then run the contents of `supabase/rls.sql` in the **Supabase SQL Editor** (idempotent `ENABLE ROW LEVEL SECURITY`, `SECURITY DEFINER` helpers, and table policies).

### 4. Seed realistic demo data (optional)

Register at least one user in the app (`/register`), then run:

```bash
npm run db:seed
```

Options:

- `npm run db:seed -- --reset` — delete the existing `phnom-penh-digital` workspace and re-seed cleanly
- `npm run db:seed -- --owner=<user-uuid>` — assign ownership to a specific `auth.users` UUID
- `SEED_OWNER_EMAIL` / `SEED_OWNER_USER_ID` — optional env vars in `.env.local` to target a specific owner
- `npm run db:seed -- --help` — show CLI usage

### 5. Start the dev server

```bash
npm run dev
```

Open `http://localhost:3000` (or `http://localhost:3000/demo` for instant sandbox mode).

---

## Quality Gates ("Constrain It")

Run all quality gates (Prettier, ESLint, `next typegen && tsc --noEmit`, Vitest unit tests, production `next build`, and Playwright E2E tests):

```bash
npm run verify
```

The exact same `npm run verify` pipeline runs automatically in GitHub Actions (`.github/workflows/ci.yml`) on every push and pull request to `main` / `master` with zero repository secrets required.

Fast local loop (without `next build` or Playwright):

```bash
npm run verify:fast
```

---

## Vercel + Supabase $0 Deploy Guide

Deploy the full-stack app for **$0/month** on free tiers (no billing required):

1. **Create a Supabase Project (Free Tier)**
   - Copy **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`) and **Anon Key** (`NEXT_PUBLIC_SUPABASE_ANON_KEY`) from **Project Settings -> API**.
   - Copy the **Transaction Pooler** connection string (`port 6543`) for `DATABASE_URL` (this codebase sets `{ prepare: false }` in `src/db/index.ts`, which is required for PgBouncer/Transaction Pooler on serverless).
2. **Push Database Schema & RLS**
   - Locally with `DATABASE_URL` set in `.env.local`, run `npm run db:push`.
   - Open **Supabase SQL Editor** and execute `supabase/rls.sql`.
3. **Configure Supabase Auth Redirect URLs**
   - In **Authentication -> URL Configuration**, set **Site URL** to your Vercel domain (e.g. `https://your-app.vercel.app`).
   - Add `https://your-app.vercel.app/auth/callback` (and `http://localhost:3000/auth/callback` for local dev) to **Redirect URLs**.
4. **Deploy to Vercel (Hobby Plan — $0)**
   - Import the GitHub repository in [Vercel](https://vercel.com/new) (Framework Preset: **Next.js**).
   - Add the 3 environment variables in **Project Settings -> Environment Variables**:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - `DATABASE_URL`
   - Click **Deploy**.
5. **Post-Deploy Seed (Optional)**
   - Sign up on your deployed site, then run `npm run db:seed` locally against your production `DATABASE_URL` to populate the `Phnom Penh Digital` workspace.
6. **Free-Tier Notes**
   - Supabase free-tier projects pause after 7 days of inactivity (wake them from the Supabase dashboard).
   - `/demo` runs 100% in the browser via `localStorage`, so portfolio visitors can test the Kanban board immediately even if your Supabase free-tier project is sleeping.
