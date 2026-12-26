# Project Status

**Last updated:** 2026-12-26

## Snapshot
- T-01 bootstrap merged via PR #1.
- T-06 web application, Neon integration and Render Blueprint merged via PR #2.
- T-02 multilingual evaluation protocol merged via PR #6.
- T-03 conservative analysis API merged via PR #5.
- T-04 deterministic faithful-rewrite baseline merged via PR #7.
- T-09 public try-before-signup funnel and API wiring merged via PR #13.
- Both services are deployed live on Render: the Next.js web app at https://behuman-web.onrender.com and the FastAPI service at https://behuman-api.onrender.com (interactive docs at `/docs`). Visitors get one free humanize, then a free-account sign-up wall; the editor rewrites through the API.

## Infrastructure
- Dedicated Neon project `behuman` exists in AWS Frankfurt (PostgreSQL 17), org `org-dry-firefly-39929896`, project id `round-snow-91647928`, default branch `br-noisy-butterfly-bgezj7v1`.
- Neon Managed Better Auth is provisioned (email/password sign-up enabled; email verification off); private Object Storage bucket `behuman-user-files` exists.
- The initial schema migration has been applied to the hosted database: `public.documents` and `public.user_files` with their indexes.
- Render service `behuman-web` (Node, Frankfurt, free plan, auto-deploy on `main`) is live with `DATABASE_URL`, `NEON_AUTH_*` and `AWS_*` env vars set; storage credentials were issued via a scoped Neon credential.
- Render service `behuman-api` (Python, Frankfurt, free plan, auto-deploy on `main`) is live at https://behuman-api.onrender.com; it is stateless and uses no secrets or database.
- `https://behuman-web.onrender.com` is registered as a Neon Auth trusted origin.
- Note: free-plan services sleep after inactivity and cold-start (~30-60s) on the next request.
- Optional CORS for the API is configurable via `BEHUMAN_CORS_ORIGINS`; it is unset (locked down) by default.
- BeHuman does not use Supabase; the owner's unrelated Supabase project remains untouched.

## Implemented
- Next.js writing workspace and Neon-backed auth/persistence/upload scaffolding.
- FastAPI health, `POST /v1/analyze`, and `POST /v1/rewrite` (T-04) merged to main.
- Eleven launch language targets, including Afghanistan Dari `prs-AF` distinct from Iranian Persian `fa-IR`.
- Multilingual evaluation protocol covering provenance, consent, human review, metrics and release gates.

## Validation gaps
- T-04 is intentionally English-only and rule-based; it is not a general paraphraser or production humanizer.
- End-to-end auth, persistence and upload flows are deployed but need a manual smoke test in the browser (sign up, save a document, upload a file).
- Email verification is off and a shared Neon Auth email sender is in use; configure a production SMTP provider and enable verification before a real public launch.
- The web app calls the API server-side via `BEHUMAN_API_URL`, so no browser CORS is needed; `BEHUMAN_CORS_ORIGINS` on the API remains unset by design.
- The rewrite baseline is deliberately English-only with a few narrow rules, so most inputs return unchanged with a transparent note; broader coverage is future work (T-05, T-07).

## Next
1. Smoke-test the live funnel: humanize once as a visitor, hit the sign-up gate, create an account, rewrite and save from the editor.
2. Build T-05 semantic/factual preservation evaluator with broader regression coverage, then expand the English-only rewrite rules.
3. Configure production SMTP and enable email verification before a real public launch; decide on Pro/billing (currently deferred).
