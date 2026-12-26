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
- Neon Auth server integration, email/password actions and auth proxy.
- Server-side document persistence scoped by authenticated Neon user ID.
- Private file upload endpoint using Neon S3-compatible Object Storage; 10 MB limit and server-side authorization.
- Application schema migration in `database/migrations/` (not applied to hosted Neon).
- Neon infrastructure policy in `neon.ts`; Render services in `render.yaml`.
- FastAPI health endpoint, tests, Dockerfile and GitHub Actions.

## Validation / blockers
- PR #2 remains open and unmerged.
- Latest CI run `51961409738` passed on commit `6e70e0fc8250bee7ce24dc729d94e5c464a41e26`: API lint/format/typecheck/tests/build checks passed; web lint/typecheck/language tests/production build passed.
- Sign-up/sign-in, database persistence and private uploads have not yet been verified end-to-end.
- Hosted database migration has not been applied.
- Render Blueprint has not been synced/created in Render, approved or deployed.

## Next
1. Complete the Neon conversion and get all CI checks green.
2. Apply the SQL migration to the BeHuman Neon branch only after owner approval.
3. Create and review a Render Blueprint plan; do not approve or deploy without explicit approval.
4. Configure Neon database and scoped storage credentials as Render secrets; verify auth, drafts and private uploads.
5. Continue NLP pipeline and rewrite engine work as separate tasks.
