# Project Status

**Last updated:** 2026-12-26

## Snapshot
T-01 bootstrap is complete and merged via [PR #1](https://github.com/mati-tech/behuman/pull/1). T-06 is underway on `feat/T-06-web-app`, tracked by [PR #2](https://github.com/mati-tech/behuman/pull/2).

## Confirmed infrastructure
- GitHub: source control.
- Render: hosting target; Blueprint prepared with automatic deploys disabled, but no services or deployments created.
- Neon: dedicated project `behuman` (`round-snow-91647928`), AWS Frankfurt (`aws-eu-central-1`), PostgreSQL 17, default branch/database `main` / `behuman`.
- Neon Managed Better Auth provisioned.
- Private Neon Object Storage bucket `behuman-user-files` created.
- Supabase is not used for BeHuman; the owner's unrelated Supabase project must remain untouched.
- Pricing and billing remain deferred.
- Eleven launch languages include Afghanistan Dari (`prs-AF`) separately from Iranian Persian/Farsi (`fa-IR` / `pes`).

## Scaffolded
- Responsive Next.js writing workspace and eleven-language selector.
- Neon Auth server integration, email/password actions, same-origin auth route handler and Next.js 16 route protection proxy.
- Server-side document persistence scoped by authenticated Neon user ID.
- Private file upload endpoint using Neon S3-compatible Object Storage; 10 MB limit and server-side authorization.
- Application schema migration in `database/migrations/` (not applied to hosted Neon).
- Neon infrastructure policy in `neon.ts`; Render services in `render.yaml`.
- FastAPI health endpoint, tests, Dockerfile and GitHub Actions.

## Validation / blockers
- PR #2 remains open and unmerged.
- Latest CI run [`51963295965`](https://github.com/mati-tech/behuman/actions/runs/51963295965) passed on current PR head `ef8ad358162f323cc70b83f02de401dc33172287`: API lint/format/typecheck/tests/compile checks passed; web lint/typecheck/language tests and production build passed.
- Sign-up/sign-in, session restoration, database persistence and private uploads have not yet been verified end-to-end.
- Neon Auth currently has no trusted production origins; localhost is allowed. Email/password is enabled but email verification is disabled. Add the Render origin and configure production SMTP/verification before public launch.
- Hosted database migration has not been applied.
- Render Blueprint has not been synced/created in Render, approved or deployed.

## Next
1. Obtain owner review/approval and merge PR #2.
2. After explicit approval, apply the SQL migration to the BeHuman Neon branch only.
3. Create and review a Render Blueprint plan; do not approve or deploy without explicit approval.
4. Configure Neon database and branch-scoped storage credentials as Render secrets; verify auth, drafts and private uploads.
5. Add the assigned Render origin to Neon Auth trusted origins and configure production email verification.
6. Continue NLP pipeline and rewrite engine work as separate tasks.
