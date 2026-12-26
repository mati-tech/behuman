# Project Status

**Last updated:** 2026-12-26

## Snapshot
T-01 bootstrap is complete and merged to `main` via [PR #1](https://github.com/mati-tech/behuman/pull/1). T-06 web application work is underway on `feat/T-06-web-app`.

## Product decisions confirmed
- **Accounts:** Supabase Auth.
- **User data:** Supabase Postgres.
- **File storage:** Supabase Storage, private by default.
- **Pricing/billing:** Deferred; do not build pricing pages, subscriptions or payment integration now.
- **Languages:** Eleven launch targets, including Afghanistan Dari (`prs-AF`) separately from Iranian Persian/Farsi (`fa-IR` / `pes`).

## What works
- FastAPI `/health` endpoint, tests, Dockerfile and GitHub Actions CI.
- Project architecture, operating guide, research notes and task backlog.
- T-01 CI passed on the final PR head before merge.

## In flight
- **T-06:** Next.js web foundation, Supabase email/password sign-up and sign-in, email callback, private draft persistence, private file uploads, eleven-language selector and language policy tests are scaffolded.
- CI now includes frontend lint, typecheck, unit tests and production build. These checks are pending the PR run; no local execution is claimed.
- Supabase integration uses environment variables and a local SQL migration. No hosted project, credentials, production migration or deployment has been created.

## Waiting / constraints
- Supabase project URL and keys are needed to exercise real hosted Auth/Storage flows; scaffold safely with placeholders until configured.
- Do not provision hosted infrastructure, deploy, or apply hosted migrations without a separate explicit go-ahead.

## Next
Run and fix the frontend CI checks, then complete accessibility and UI tests. Once the owner supplies Supabase project URL and anon key, verify real sign-up, sign-in, draft persistence and private file uploads. Keep the NLP API boundary replaceable while the rewrite pipeline is developed.
