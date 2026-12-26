# Changelog

Notable user-facing changes are recorded here after their pull requests are merged.

## Unreleased
- T-06: replace Supabase scaffold with Neon Auth, Neon Postgres and private Neon Object Storage; add Render Blueprint and update architecture documentation. Latest CI run 51963295965 passed on PR #2 head ef8ad358162f323cc70b83f02de401dc33172287; pending owner review.

## 2026-12-26
- T-04: add `POST /v1/rewrite`, a provider-neutral deterministic faithful-rewrite baseline with protected spans, revision traces and safe no-op fallbacks; non-English inputs returned unchanged (PR #7).
- T-03: add `POST /v1/analyze` with conservative language hints, explicit override and lightweight segmentation (PR #5).
- T-02: define the multilingual evaluation protocol covering provenance, consent, human review, metrics and release gates (PR #6).
- Merged T-01 repository bootstrap: operating documentation, multilingual research baseline, FastAPI health endpoint, tests, Dockerfile and GitHub Actions CI.
