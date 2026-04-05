# Phase 0/1 Plan

## Current repo state
- Repository is nearly empty (only `.git` metadata and `.gitkeep`).
- No existing app scaffold, dependencies, or documentation.

## Assumptions
- Supabase project is configured by environment variables at runtime.
- Auth uses Supabase email OTP/magic-link and `auth.users` identity.
- Single-user-first UX, but data model must support multi-user via workspace membership.
- Phase 0/1 implementation should prioritize correctness and maintainability over advanced UX.

## Architecture choices
- Next.js App Router + TypeScript + Tailwind CSS.
- Supabase SSR clients for server and browser contexts.
- Feature-oriented structure: `features/auth`, `features/courses`, `features/content-tree`.
- Canonical `content_nodes` table for hierarchical nodes.
- Server actions for mutations; SQL migration for core constraints + RLS.
- React Flow for read-only map view derived from canonical tree.

## Ordered implementation steps
1. Scaffold Next.js app with pnpm and baseline tooling.
2. Add env template, README, devcontainer, and core scripts.
3. Implement Supabase client utilities and auth flow.
4. Add protected app shell and onboarding flow.
5. Create SQL migration with schema, constraints, and RLS policies.
6. Build courses overview CRUD.
7. Build course detail + sections management.
8. Build content tree outline CRUD, numbering, collapse state, and move actions.
9. Add read-only React Flow map view from same tree.
10. Run lint, typecheck, build; fix blockers.
11. Update this plan with actual outcomes and limitations.

## Risks / tradeoffs
- Tree mutation complexity is non-trivial; implement robust but minimal movement rules.
- RLS policy design can be verbose; keep explicit membership checks.
- React Flow on small screens can become dense; keep read-only minimal overview.
- First-run onboarding via app logic must be idempotent to avoid duplicates.

---

## What was actually built
- Scaffolded a Next.js App Router TypeScript project structure (manual scaffold due package registry access restriction in this environment).
- Added baseline config files: `package.json`, `tsconfig.json`, `next.config.ts`, Tailwind/PostCSS config, ESLint config, `.gitignore`, `.env.example`, and `.devcontainer`.
- Implemented Supabase SSR helpers, auth sign-in page, middleware route protection, and auth callback exchange flow.
- Added first-run onboarding logic to create workspace/member/course/sections/sample content for newly authenticated users.
- Added SQL migration with workspace/course/content tables, constraints, and RLS policies based on workspace membership.
- Implemented course CRUD list view and course detail page with section CRUD/reorder.
- Implemented canonical outline tree rendering with heading numbering, collapse state, placeholder status badges, and basic mutation actions.
- Added read-only React Flow map view derived from the same content tree dataset.

## Validations run
- `pnpm install` (failed due network/registry 403 in environment).
- `pnpm lint` (blocked because dependencies could not be installed).
- `pnpm typecheck` (fails due missing installed dependencies and resulting unresolved Next/React/Supabase types).
- `pnpm build` (blocked because dependencies could not be installed).

## Remaining TODOs
- Re-run install, lint, typecheck, and build in an environment with npm registry access.
- Add mutation hardening for deep subtree re-parent/depth normalization.
- Improve map-to-outline focus interaction (currently simple read-only render).
- Tighten UX around confirmations and mobile ergonomics.

## Known limitations
- This environment prevented dependency installation (`ERR_PNPM_FETCH_403`), so runtime validation was not possible here.
- Some phase 1 movement behaviors are implemented in minimal form and should receive additional invariant checks.
- UI is intentionally utilitarian and compact; not production-polished.
