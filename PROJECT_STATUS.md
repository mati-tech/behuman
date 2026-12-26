# Project Status

**Last updated:** 2026-12-26

## Snapshot
- T-01 bootstrap merged via PR #1.
- T-06 web application, Neon integration and Render Blueprint merged via PR #2. The app is not deployed; no Render services or public URL exist.
- T-02 multilingual evaluation protocol is proposed in PR #6.
- T-03 conservative analysis API is proposed in PR #5.

## Infrastructure
- Dedicated Neon project `behuman` exists in AWS Frankfurt (PostgreSQL 17).
- Neon Managed Better Auth is provisioned; private Object Storage bucket `behuman-user-files` exists.
- Hosted SQL migration has not been applied.
- No Render services, secrets, or deployments have been created.
- BeHuman does not use Supabase; the owner's unrelated Supabase project remains untouched.

## Implemented
- Next.js writing workspace and Neon-backed auth/persistence/upload scaffolding.
- FastAPI health endpoint and T-03 `POST /v1/analyze` implementation on its PR branch.
- Eleven launch language targets, including Afghanistan Dari `prs-AF` distinct from Iranian Persian `fa-IR`.
- Multilingual evaluation protocol covering provenance, consent, human review, metrics and release gates.

## Validation gaps
- Neon auth, persistence and private uploads require end-to-end verification after an owner-approved migration and secure environment setup.
- Neon Auth production trusted origins and SMTP/email verification need configuration before public launch.
- Rewrite generation and semantic/factual validation are not implemented.
- No public live version exists.

## Next
1. Complete CI and merge T-02 and T-03 changes.
2. Build T-04 provider-neutral faithful rewrite baseline.
3. Review and test Neon integration locally, then request explicit approval before hosted migration.
4. Request explicit approval before creating Render services or deploying.
