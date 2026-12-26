# Project Status

**Last updated:** 2026-12-26

## Snapshot
T-01 is merged via [PR #1](https://github.com/mati-tech/behuman/pull/1). T-06 is implemented on [PR #2](https://github.com/mati-tech/behuman/pull/2), still open for owner review; latest CI run `51964570529` passed on its current head `cae60afd9e2f6815b6d4008bbcb64a80b84f0f59`.

## Confirmed infrastructure
- GitHub: source control.
- Render: hosting target; Blueprint prepared with automatic deploys disabled; no services/deployments created.
- Neon: dedicated project `behuman`, PostgreSQL 17 in AWS Frankfurt; Managed Better Auth provisioned; private bucket `behuman-user-files` created.
- Supabase is not used for BeHuman; the owner's unrelated Supabase project remains untouched.
- Eleven launch targets include Afghanistan Dari (`prs-AF`) separately from Iranian Persian/Farsi (`fa-IR` / `pes`).

## What works / is scaffolded
- T-01 FastAPI health endpoint, tests, Docker and CI.
- T-06 Next.js writing workspace, Neon Auth integration, user-scoped draft persistence, private file upload route, SQL migration and Render Blueprint are in PR #2.
- T-02 evaluation protocol and language matrix are drafted on `docs/T-02-multilingual-benchmark`; no corpus has been collected and no model benchmark has been run.

## Owner gates / validation gaps
- PR #2 and the T-02 PR are not merged; review/approval remains with the owner.
- Neon hosted migration is not applied; auth, persistence and storage require end-to-end verification.
- Render Blueprint has not been synced, services have not been created, and no deployment has occurred.
- Add Render origin to Neon Auth trusted origins and configure production SMTP/email verification before public launch.
- No user text is used for model training without explicit opt-in.

## Next
1. Review PR #2 (T-06) and PR #3 (T-02).
2. After owner approval, apply the schema migration to the BeHuman Neon branch only.
3. Review a Render Blueprint plan; do not apply or deploy without explicit approval.
4. Implement T-03 API contracts and language/locale handling after T-02 is reviewed.
