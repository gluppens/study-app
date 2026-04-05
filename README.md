# Study App (Phase 0/1)

## Stack overview
- Next.js App Router + TypeScript
- Tailwind CSS
- Supabase (Auth + Postgres + RLS)
- React Flow (secondary map/overview)
- pnpm package manager
- Vercel-compatible deployment

## Local setup
1. Install Node 22+ and pnpm.
2. Copy env template:
   - `cp .env.example .env.local`
3. Fill Supabase values.
4. Install deps: `pnpm install`
5. Start dev server: `pnpm dev`

## Required env vars
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (reserved for future server-side admin operations)
- `NEXT_PUBLIC_SITE_URL` (e.g. `http://localhost:3000`)

## Scripts
- `pnpm dev`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm build`

## Supabase migrations
- SQL migration is in `supabase/migrations/202604050001_phase0_phase1.sql`.
- Apply with Supabase CLI:
  - `supabase db push`
  - or run SQL in Supabase SQL editor.

## Auth flow
- Sign-in page uses Supabase OTP/magic-link.
- Callback route exchanges code for session.
- Middleware protects app routes and redirects anonymous users to `/sign-in`.
- First login triggers onboarding to create personal workspace + starter content.

## Deploy (Vercel)
1. Push repository to GitHub.
2. Import project in Vercel.
3. Set the env vars listed above.
4. Ensure Supabase redirect URLs include deployed domain + `/auth/callback`.
5. Deploy.
