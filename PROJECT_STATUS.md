# Project Status

**Last updated:** 2026-12-26

## Snapshot
- T-01 bootstrap merged via PR #1.
- T-06 web application, Neon integration and Render Blueprint merged via PR #2.
- T-02 multilingual evaluation protocol merged via PR #6.
- T-03 conservative analysis API merged via PR #5.
- T-04 deterministic faithful-rewrite baseline merged via PR #7.
- The FastAPI service is deployed live on Render at https://behuman-api.onrender.com (interactive docs at `/docs`). The Next.js web app is not deployed.

## Infrastructure
- Dedicated Neon project `behuman` exists in AWS Frankfurt (PostgreSQL 17).
- Neon Managed Better Auth is provisioned; private Object Storage bucket `behuman-user-files` exists.
- Hosted SQL migration has not been applied.
- Render service `behuman-api` (Python, Frankfurt, free plan, auto-deploy on `main`) is live at https://behuman-api.onrender.com; it is stateless and uses no secrets or database. Note: free-plan services sleep after inactivity and cold-start on the next request.
- The `behuman-web` service is not yet created; it requires `DATABASE_URL`, `AWS_*` storage keys and an owner-approved Neon migration before it can run.
- Optional CORS for the API is configurable via `BEHUMAN_CORS_ORIGINS`; it is unset (locked down) by default.
- BeHuman does not use Supabase; the owner's unrelated Supabase project remains untouched.

## Implemented
- Next.js writing workspace and Neon-backed auth/persistence/upload scaffolding.
- FastAPI health, `POST /v1/analyze`, and `POST /v1/rewrite` (T-04) merged to main.
- Eleven launch language targets, including Afghanistan Dari `prs-AF` distinct from Iranian Persian `fa-IR`.
- Multilingual evaluation protocol covering provenance, consent, human review, metrics and release gates.

## Validation gaps
- T-04 is intentionally English-only and rule-based; it is not a general paraphraser or production humanizer.
- Neon auth, persistence and private uploads require end-to-end verification after an owner-approved migration and secure environment setup.
- Neon Auth production trusted origins and SMTP/email verification need configuration before public launch.
- The web UI is not yet live; only the API is deployed.

## Next
1. Build T-05 semantic/factual preservation evaluator with broader regression coverage.
2. Deploy the Next.js web app: apply the owner-approved Neon migration, set `DATABASE_URL` and `AWS_*` secrets in Render, then create `behuman-web` and verify auth and persistence end-to-end.
3. Set `BEHUMAN_CORS_ORIGINS` on `behuman-api` to the web origin once the web app is live.
