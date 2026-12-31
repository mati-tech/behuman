# Project Status

**Last updated:** 2026-12-31

## Snapshot

- T-01 through T-10 are implemented or merged as recorded in the task history in [AGENT.md](AGENT.md).
- Existing Render services remain live: the legacy Next.js site at https://behuman-web.onrender.com and the FastAPI NLP service at https://behuman-api.onrender.com.
- **T-11a–T-11d are merged.** The API contract, Node/Fastify application API foundation, static React/Vite frontend and GitHub Pages workflow are in `main`.
- The static frontend is deployed at **https://behuman.azizlabs.tech/**. The Pages workflow uses `VITE_BASE_PATH=/`; the GitHub project URL is not a supported target.
- **T-11e is the current focus:** verify the API/auth/database/storage integration, strengthen adversarial tests and complete browser end-to-end validation.
- The new application API is implemented in the repository but **not deployed to Render**. The Pages app remains in preview mode until public API/Auth configuration is supplied.
- The existing Next.js Render app is unchanged and remains the rollback path. No production cutover has occurred.
- Recent inspection of the currently connected Render and Neon integrations did not expose the BeHuman services/project recorded in this repository. Treat the hosted resource details below as repository history until the correct accounts are connected and live configuration is re-verified.
- No new Render service, Neon trusted-origin, production secret, database migration or DNS change was made during the Pages migration.

## Target architecture

- **Frontend:** static React 19 + TypeScript + Vite SPA, deployed to GitHub Pages.
- **Application API:** Node.js + TypeScript + Fastify service on Render for user-scoped document CRUD, private file operations, rate limits and NLP proxying.
- **NLP service:** existing Python + FastAPI service on Render, retaining `/v1/analyze` and `/v1/rewrite`.
- **Identity:** Neon Managed Better Auth through the official browser SDK; the application API verifies bearer JWTs against the configured issuer and JWKS.
- **Data and storage:** Neon PostgreSQL and private Neon Object Storage; privileged access stays server-side. No Supabase migration.

## Current infrastructure recorded in project history

The following values are recorded in prior project documentation and must be re-verified against the correct connected accounts before any hosted change:

- Dedicated Neon project `behuman` in AWS Frankfurt (PostgreSQL 17).
- Neon Managed Better Auth and private Object Storage bucket `behuman-user-files`.
- Existing schema tables `public.documents` and `public.user_files`.
- Legacy Render web service `behuman-web` and NLP service `behuman-api`.
- Existing frontend URL https://behuman-web.onrender.com and NLP API URL https://behuman-api.onrender.com.

Do not infer that these resources are visible in the currently connected provider accounts or change them without re-verification and explicit approval.

## Implemented

- Next.js writing workspace and original Neon integration in `apps/web`.
- FastAPI health, analysis and rewrite endpoints in `services/api`.
- Eleven language targets, including Afghanistan Dari `prs-AF` distinct from Iranian Persian `fa-IR`.
- Multilingual evaluation protocol and rewrite safety baseline.
- Browser-to-application API contract in `docs/APP_API_CONTRACT.md`.
- Node/Fastify service in `services/app-api`: Neon bearer-JWT/JWKS verification, identity endpoint, owner-scoped document CRUD, private file operations, exact-origin CORS, rate limits and NLP proxy.
- Static Vite/React frontend in `apps/static-web`: landing/editor experience, eleven language choices, styles, anonymous try UX, Neon auth integration, saved-document UI and private-file UI.
- GitHub Actions workflow to typecheck, test, build and deploy the static frontend to GitHub Pages.
- Custom-domain base-path fix for `https://behuman.azizlabs.tech/`.

## Current task: T-11e — Integration and security validation

1. Reconnect the correct Render and Neon accounts and verify the existing BeHuman resources.
2. Confirm the Neon schema, Auth issuer/JWKS values and private Object Storage endpoint/bucket.
3. Add adversarial route/integration tests for invalid and expired tokens, wrong issuer, cross-user access, CORS rejection, upload limits/rollback, file deletion and NLP failures.
4. Deploy the application API only after explicit owner approval and configure server-only environment variables.
5. Configure exact-origin CORS and Neon Auth trusted origins after confirming the final origins.
6. Set the public GitHub repository variables `BEHUMAN_APP_API_URL` and `BEHUMAN_NEON_AUTH_URL`, then redeploy Pages.
7. Browser-test sign-up, sign-in, session restoration, document CRUD, private file upload/download/delete, anonymous try and humanize flow.
8. Keep the existing Next.js Render service until the new architecture is accepted and cutover is explicitly approved.

## Validation gaps and launch gates

- Application API route-level adversarial and live integration coverage is incomplete; current CI typecheck/build alone is not sufficient for production readiness.
- New Pages frontend auth, saved documents and file operations are not yet verified end-to-end.
- Email verification is off and production SMTP configuration remains a launch consideration; verify the current Neon Auth configuration before public launch.
- T-04 rewrite behavior is a deliberately narrow English-only deterministic baseline; it is not yet a broad multilingual humanizer.
- Per-language quality and Afghanistan Dari evaluation remain open.
- Production deployment, hosted resource changes, database migrations, DNS and secret changes remain owner-gated.
