# Project Progress

> Keep this file short (15–25 lines). Read it at the start of every new chat; update it after every milestone.

## Current Status

- **Active Phase:** Step 2 Completed — Live `$0` deploy on Supabase Free Tier (`ap-southeast-1`) + Vercel Hobby (`https://mini-kanban-workspace.vercel.app`), schema pushed, RLS applied, and `phnom-penh-digital` seeded
- **Last Verified:** `npm run verify` exited `0` (Prettier, ESLint, `next typegen && tsc --noEmit`, Vitest 77/77, `next build`, Playwright 17/17)

## Completed

- **Phase 0–4:** Next.js App Router + TypeScript strict + Tailwind CSS, Drizzle schema & RLS (`supabase/rls.sql`), Supabase SSR Auth, RBAC, `@dnd-kit` + `fractional-indexing`, URL-synced filters, shortcuts (`C`, `/`, `Esc`), `TaskDetailDrawer`, Comments CRUD.
- **Phase 5–6:** Shared seed (`npm run db:seed`), `/demo` `localStorage` sandbox with live RBAC/board switching, GitHub Actions CI, RLS hardening, and sleeping-Supabase error recovery.
- **Phase 7:** `Kantumruy Pro` + `Geist` typography, Light/Dark theme toggle, bilingual Khmer/English i18n (`ខ្មែរ` default + `EN` switcher), Clean Modern Indigo/Slate UI redesign, and Phnom Penh Digital demo data.
- **Step 2 ($0 Production Deploy):** Supabase project `mini-kanban-workspace` (`ap-southeast-1`), `npm run db:push` + `supabase/rls.sql` + `npm run db:seed`, Vercel Hobby deploy (`https://mini-kanban-workspace.vercel.app` & `/demo`), Auth URLs configured, `README.md` updated.

## Key Decisions

- `$0` budget only (Next.js + Supabase free tier + Drizzle ORM + Vercel Hobby + GitHub Actions).
- `npm run verify` runs the exact CI pipeline locally (`verify:fast` + `build` + `test:e2e`).
