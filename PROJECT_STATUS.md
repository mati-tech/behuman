# Project Status

**Last updated:** 2026-12-26

## Snapshot
- T-01 bootstrap merged via PR #1.
- T-06 web application, Neon integration and Render Blueprint merged via PR #2. The app is not deployed; no Render services or public URL exist.
- T-02 multilingual evaluation protocol merged via PR #6.
- T-03 conservative analysis API merged via PR #5.
- T-04 deterministic faithful-rewrite baseline is in progress on `feat/T-04-faithful-rewrite-baseline`.

## Infrastructure
- Dedicated Neon project `behuman` exists in AWS Frankfurt (PostgreSQL 17).
- Neon Managed Better Auth is provisioned; private Object Storage bucket `behuman-user-files` exists.
- Hosted SQL migration has not been applied.
- No Render services, secrets, or deployments have been created.
- BeHuman does not use Supabase; the owner's unrelated Supabase project remains untouched.

## Implemented
- Next.js writing workspace and Neon-backed auth/persistence/upload scaffolding.
- FastAPI health, `POST /v1/analyze`, and T-04 `POST /v1/rewrite` on its feature branch.
- Eleven launch language targets, including Afghanistan Dari `prs-AF` distinct from Iranian Persian `fa-IR`.
- Multilingual evaluation protocol covering provenance, consent, human review, metrics and release gates.

## Validation gaps
- T-04 is intentionally English-only and rule-based; it is not a general paraphraser or production humanizer.
- Neon auth, persistence and private uploads require end-to-end verification after an owner-approved migration and secure environment setup.
- Neon Auth production trusted origins and SMTP/email verification need configuration before public launch.
- No public live version exists.

## Next
1. Complete T-04 tests and CI; review and merge its PR only when checks pass.
2. Build T-05 semantic/factual preservation evaluator with broader regression coverage.
3. Review and test Neon integration locally, then request explicit approval before hosted migration.
4. Request explicit approval before creating Render services or deploying.
