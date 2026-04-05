# AGENTS.md

## Repo layout
- `src/app`: Next.js App Router pages/layouts.
- `src/features`: Feature modules (`auth`, `courses`, `content-tree`).
- `src/lib`: Shared libraries (`supabase`, `domain`, server helpers).
- `supabase/migrations`: SQL schema + RLS migrations.
- `docs`: Planning and implementation notes.

## Important commands
- `pnpm install`
- `pnpm dev`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm build`

## Engineering conventions
- TypeScript-first, keep functions small and composable.
- Prefer server components/actions for data reads/mutations.
- Keep domain invariants in server/database logic.
- Mobile/tablet-first compact UI with Tailwind utility classes.
- Use canonical content tree data for both outline and map views.

## Scope guardrails (phase 0/1 only)
- Build only foundation + content engine.
- No AI generation, appendices/flashcard/audio engines, search, collaboration, offline sync, or exam features.
- Keep text editing plain-text; no rich text editor.

## What not to touch in phase 0/1
- No later-phase automation pipelines.
- No speculative infra/services beyond Supabase + Next/Vercel baseline.

## Definition of done (phase 0/1)
- Authenticated app shell with Supabase auth and protected routes.
- Supabase schema + RLS + first-run onboarding.
- Course/section/content tree CRUD and movement actions.
- Outline + read-only React Flow map from same source tree.
- Passing `lint`, `typecheck`, and `build`.
