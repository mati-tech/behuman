# Project Status

**Last updated:** 2026-12-31

## Snapshot
- T-01 bootstrap merged via PR #1.
- T-06 web application, Neon integration and Render Blueprint merged via PR #2.
- T-02 multilingual evaluation protocol merged via PR #6.
- T-03 conservative analysis API merged via PR #5.
- T-04 deterministic faithful-rewrite baseline merged via PR #7.
- T-09 public try-before-signup funnel and API wiring merged via PR #13.
- Existing services are deployed on Render: the Next.js web app at https://behuman-web.onrender.com and the FastAPI service at https://behuman-api.onrender.com.
- **T-11 migration:** Architecture (PR #16), API contract (PR #17), Render application API foundation (PR #18), and static frontend + Pages workflow (PR #19) are merged. All four CI jobs pass on `main`. The GitHub Pages workflow has successfully deployed the static frontend. The owner configured `behuman.azizlabs.tech` as the single custom Pages domain; this follow-up fixes the build base path to `/` so assets load from the domain root. The previous `https://mati-tech.github.io/behuman/` project URL is no longer a supported target. The new Render application API is not deployed and the Pages build remains in preview mode until API/Auth public URLs are configured. The custom-domain root-path correction has been merged and deployed successfully. No new Render service, Neon trusted-origin, secret, or DNS changes have been made.

## Target architecture
- **Frontend:** static React + TypeScript SPA (Vite proposed), deployed by GitHub Actions to GitHub Pages.
- **Application API:** Node.js + TypeScript service on Render for user-scoped document CRUD, private file operations, rate limits and NLP proxying. The static frontend uses the official Neon Managed Auth browser SDK; the API validates bearer JWTs using the branch's JWKS.
- **NLP service:** existing Python FastAPI service on Render, retaining `/v1/analyze` and `/v1/rewrite`.
- **Data/auth/storage:** existing Neon project, Postgres schema, Managed Better Auth and private Object Storage bucket remain in use. No Supabase migration.
- GitHub Pages cannot host the existing Next.js server component, server actions or route handlers. A static export alone will not preserve current behavior.

## Current infrastructure (existing deployment; not yet migrated)
- Dedicated Neon project `behuman` exists in AWS Frankfurt (PostgreSQL 17), org `org-dry-firefly-39929896`, project id `round-snow-91647928`, default branch `br-noisy-butterfly-bgezj7v1`.
- Neon Managed Better Auth is provisioned (email/password sign-up enabled; email verification off); private Object Storage bucket `behuman-user-files` exists.
- The initial schema migration has been applied to the hosted database: `public.documents` and `public.user_files` with their indexes.
- Render service `behuman-web` (Node, Frankfurt, free plan, auto-deploy on `main`) is live with `DATABASE_URL`, `NEON_AUTH_*` and `AWS_*` env vars set; storage credentials were issued via a scoped Neon credential.
- Render service `behuman-api` (Python, Frankfurt, free plan, auto-deploy on `main`) is live at https://behuman-api.onrender.com; it is stateless and uses no secrets or database.
- `https://behuman-web.onrender.com` is registered as a Neon Auth trusted origin. The future Pages origin will need to be registered and tested before cutover.
- Optional CORS for the API is configurable via `BEHUMAN_CORS_ORIGINS`; it is unset (locked down) by default. The future browser-facing application backend will require an exact-origin CORS policy if hosted on a different origin.
- BeHuman does not use Supabase; the owner's unrelated Supabase project remains untouched.

## Implemented
- Next.js writing workspace and Neon-backed auth/persistence/upload scaffolding in the current Render web service.
- FastAPI health, `POST /v1/analyze`, and `POST /v1/rewrite` (T-04) merged to main.
- Eleven launch language targets, including Afghanistan Dari `prs-AF` distinct from Iranian Persian `fa-IR`.
- Multilingual evaluation protocol covering provenance, consent, human review, metrics and release gates.

## T-11b Render application API (merged · PR #18)\n- Added `services/app-api`, a Node.js/TypeScript Fastify service.\n- Implemented Neon Auth JWT/JWKS verification, identity endpoint, owner-scoped document CRUD, private S3-compatible file upload/list/download/delete, public rate-limited humanize proxy, exact-origin CORS and safe error responses.\n- Hardened exact-origin allowlist parsing, bearer-header parsing, request IDs, upload filename handling, upload rollback logging and file deletion ordering. NLP proxy requests now forward only validated fields and reject malformed upstream rewrite responses.\n- Added isolated unit tests for CORS parsing, bearer token parsing, UUID validation and filename sanitization. CI runs those tests, typecheck and build. Full JWT/database/storage route integration tests and deployment validation remain open; this code has not been deployed and must not be treated as production-ready.\n\n## T-11a API contract (merged · PR #17)
- Browser-to-Render API contract is documented in `docs/APP_API_CONTRACT.md`.
- Neon Managed Auth remains the identity provider and is accessed through the official `@neon/auth` browser SDK. The browser sends short-lived bearer JWTs to the Render application API; the API verifies them against the configured JWKS.
- The contract covers public rate-limited humanize, authenticated identity, document CRUD, private file upload/download/delete, ownership checks, safe errors and environment variables.
- The contract is implemented as the baseline for T-11b; automated adversarial coverage remains open. No hosted configuration or trusted-domain changes were made.

## T-11 migration plan
1. Inventory all Next.js server-only behavior and specify browser-to-backend API contracts.
2. Build the Render application backend for auth/session, user-scoped documents, private file authorization and NLP proxying.
3. (PR #19) Port the frontend to `apps/static-web`, a Vite React/TypeScript SPA. Landing page, three anonymous tries, eleven languages, editor, Neon email auth, saved drafts and private file UX are implemented; live integration remains unverified.
4. (PR #19) Add GitHub Actions build/test/deploy workflow for GitHub Pages (T-11d); deployment succeeded. Custom-domain follow-up sets `VITE_BASE_PATH=/` for `behuman.azizlabs.tech`.
5. Complete security tests for exact-origin CORS, JWT validation, server-side authorization, rate limits and upload validation.
6. Run end-to-end regression tests and document rollback before any owner-approved cutover.

## Validation gaps and launch gates
- Current live auth, persistence and upload flows still need a browser smoke test.
- Email verification is off and a shared Neon Auth email sender is in use; configure production SMTP and enable verification before a real public launch.
- T-04 is intentionally English-only and rule-based; it is not a general paraphraser or production humanizer.
- The rewrite baseline is deliberately narrow; broader coverage remains future work (T-05, T-07).
- T-11b API foundation is merged with isolated security-helper tests, typecheck and build in CI. Full JWT/database/storage route integration tests remain pending. T-11c static frontend and T-11d Pages deployment are implemented at the custom domain; root-path correction is deployed. Production cutover remains blocked on app API deployment, Neon Auth/CORS configuration and end-to-end validation.
- Cross-origin cookie behavior depends on the final custom domain. Do not select cookie/CORS settings until the frontend and API origins are known and browser-tested.
- Production deployment, DNS changes, Render resource changes, hosted migrations and secret changes remain owner-gated.
