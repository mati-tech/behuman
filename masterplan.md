# MASTERPLAN

> Read `AGENT.md`, `improvement.md` and `PROJECT_STATUS.md` before work. The owner-provided project decisions in `AGENT.md` override generic defaults below.

## Project inputs
- **Project:** BeHuman, an open-source multilingual writing-quality and faithful rewriting platform.
- **Repository:** `mati-tech/behuman`
- **Owner:** `mati-tech`
- **Target stack:** GitHub Pages static React + TypeScript frontend; Render-hosted Node.js/TypeScript application backend; Render-hosted Python + FastAPI NLP API; Neon Postgres, Neon Managed Better Auth and private Neon Object Storage. Pricing/billing is deferred.

## Collaboration protocol
- One backlog task (T-XX) per branch and PR.
- Check current `main` and open PRs before starting a task.
- Claim the task in `AGENT.md` §8 before implementation.
- Use Conventional Commits and focused, grouped changes.
- Run lint, typecheck, tests and build; CI must be green before merge.
- Keep coordination documents current in place; do not append status logs.

## Target deployment architecture
1. **GitHub Pages:** serves the static browser application only (HTML, CSS, JavaScript and public assets). Build output must be deployable without a Node server. Do not expose private environment variables, database credentials, storage credentials or auth secrets.
2. **Render application API:** owns user-scoped document CRUD, upload/download authorization, rate limits and NLP proxying. Neon Managed Better Auth remains the identity provider; the static frontend uses the official `@neon/auth` browser SDK, obtains short-lived bearer JWTs, and sends them to the API. The API verifies signatures with the branch's JWKS and validates issuer/expiry before deriving the user ID. Only the API has privileged Postgres/Object Storage credentials.
3. **Render NLP API:** retains the Python FastAPI analysis and rewrite endpoints. The application backend calls it server-to-server where possible, keeping API policy and abuse controls centralized.
4. **Neon:** remains the system of record for Postgres, Managed Better Auth and private Object Storage. No Supabase migration is planned.

### Required migration sequence
- **T-11a — Boundary and contracts:** inventory every Next.js server dependency and define typed browser-to-API endpoints, error shapes and auth behavior before moving UI. Contract: `docs/APP_API_CONTRACT.md` (merged via PR #17).
- **T-11b — Render application API:** merged via PR #18. Fastify service in `services/app-api` implements Neon bearer-JWT/JWKS verification, user-scoped document CRUD, private file operations, rate limits, exact-origin CORS and NLP proxy. CI typecheck/build passed. Adversarial security/integration tests remain open. No deployment or hosted configuration changes were made.
- **T-11c — Static frontend:** implemented in PR #19 on `feat/T-11c-static-frontend`. Vite React/TypeScript SPA in `apps/static-web` includes landing, three anonymous tries (localStorage UX gate only), editor, eleven languages, Neon email auth, saved drafts and private file UX. CI baseline passed; live Neon/Render integration remains unverified. Existing `apps/web` remains unchanged.
- **T-11d — Pages automation:** GitHub Actions workflow added in PR #19. It builds/tests the static frontend and deploys `dist/` to GitHub Pages using Actions OIDC. Pages deployment is live on the owner-configured custom domain `https://behuman.azizlabs.tech/`. The workflow builds with `VITE_BASE_PATH=/` because this custom domain is the sole supported Pages URL; the repository project URL `https://mati-tech.github.io/behuman/` is not a supported target. Public API/Auth URLs are optional repository variables; no secrets are embedded in the frontend.
- **T-11e — Security and integration:** exact-origin CORS, JWT signature/issuer/expiry validation, server-side authorization, rate limits, file size/type validation and no raw draft text in logs. Verify Neon Auth trusted origins and token refresh in supported browsers.
- **T-11f — Cutover and rollback:** verify production-like auth, session restoration, document CRUD, uploads, anonymous try, editor rewrite, API failures and mobile behavior. Keep the existing Render Next.js service available until the new Pages + BFF flow is accepted. Cutover, DNS changes, Render resource changes and deployments require explicit owner approval.

### Important hosting constraints
- GitHub Pages cannot run Next.js SSR, Server Actions, API routes, middleware or server-side database access.
- A simple `output: "export"` change is not sufficient: current `apps/web/src/app/page.tsx` is an async server component and `apps/web/src/app/actions.ts` contains auth, database and server proxy actions.
- Do not point the browser directly at Neon Postgres or private Object Storage.
- Cross-origin cookie auth can fail if the Pages site and API are on unrelated sites. Prefer a custom API hostname under the same registrable domain as the Pages custom domain, then verify `SameSite`, `Secure`, CORS credentials and CSRF behavior in real browsers. Do not guess cookie settings before the domain is known.
- Anonymous one-free-try enforcement in localStorage is only a UX gate; server-side rate limiting and abuse controls are required.

## Owner-gated actions
Do not apply hosted database migrations, create or modify hosted Render resources, deploy, alter DNS/secrets, spend money, enable paid services, delete data, force-push, or rewrite published history without explicit owner approval. Approval to implement the migration does not itself authorize production cutover, DNS changes, hosted migrations or deployment.

## Security and product principles
- Never commit credentials or private user text.
- Treat user drafts as private; no training use without explicit opt-in.
- Scope all user data by authenticated user ID.
- Preserve entities, numbers, dates, quotes, links, negation, modality and technical terms.
- Prefer deterministic no-op/refusal to unsafe transformation.
- Do not optimize for detector evasion or promise detector outcomes.
- Afghanistan Dari (`prs-AF`) is distinct from Iranian Persian/Farsi (`fa-IR` / `pes`); use Afghanistan-based Dari reviewers for evaluation.

## Definition of done
Task-specific tests, lint, typecheck, build, green CI, updated docs, clear PR description, migration and rollback notes, and merge after owner authorization. Production cutover remains separately gated.
