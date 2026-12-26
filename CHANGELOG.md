# Changelog

Notable user-facing changes are recorded here after their pull requests are merged.

## Unreleased
- T-06: replace Supabase scaffold with Neon Auth, Neon Postgres and private Neon Object Storage; add Render Blueprint and update architecture documentation. Latest CI run 51963295965 passed on PR #2 head ef8ad358162f323cc70b83f02de401dc33172287; pending owner review.

## 2026-12-27
- T-10: add an optional, provider-neutral model-backed rewrite path (any OpenAI-compatible provider via `REWRITE_API_KEY`/`REWRITE_MODEL`/`REWRITE_API_BASE`), with number/link/length/script preservation gates and automatic fallback to the deterministic baseline. Disabled by default; no detector-evasion.

## 2026-12-26
- T-09: add a public landing page with a free one-time "humanize" try for visitors, a sign-up wall afterward, and a working rewrite button in the authenticated editor; the web app calls the NLP API server-side. Pro is referenced as a later free-account upsell; no billing (PR #13).
- Deployment: both services are live on Render — the Next.js web app at https://behuman-web.onrender.com and the FastAPI service at https://behuman-api.onrender.com. The hosted Neon schema migration was applied and auth/database/storage env vars configured.
- API: add optional env-driven CORS (`BEHUMAN_CORS_ORIGINS`), off by default (PR #10).
- T-04: add `POST /v1/rewrite`, a provider-neutral deterministic faithful-rewrite baseline with protected spans, revision traces and safe no-op fallbacks; non-English inputs returned unchanged (PR #7).
- T-03: add `POST /v1/analyze` with conservative language hints, explicit override and lightweight segmentation (PR #5).
- T-02: define the multilingual evaluation protocol covering provenance, consent, human review, metrics and release gates (PR #6).
- Merged T-01 repository bootstrap: operating documentation, multilingual research baseline, FastAPI health endpoint, tests, Dockerfile and GitHub Actions CI.
