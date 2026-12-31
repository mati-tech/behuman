# BeHuman

BeHuman is an open-source, multilingual writing-quality platform. It helps people revise AI-assisted drafts while preserving meaning, facts and author intent.

> **Responsible use:** BeHuman improves writing quality. It does not promise detector evasion or a guaranteed human classification.

## Current project status

The static frontend is published at **[https://behuman.azizlabs.tech/](https://behuman.azizlabs.tech/)** through GitHub Pages.

The migration to the static frontend is in progress:
- The Vite + React + TypeScript frontend is deployed to GitHub Pages.
- The Node.js + TypeScript application API foundation is implemented in `services/app-api`, but it has **not yet been deployed to Render**.
- The existing Next.js website remains available at [https://behuman-web.onrender.com](https://behuman-web.onrender.com) as the current service and rollback path.
- The existing FastAPI NLP service remains at [https://behuman-api.onrender.com](https://behuman-api.onrender.com).
- The Pages frontend is in preview mode until the application API and Neon Auth public configuration are connected and end-to-end tested.

Do not interpret the Pages deployment as confirmation that sign-in, saved documents, uploads or humanization are fully working on the new frontend. See [PROJECT_STATUS.md](PROJECT_STATUS.md) for the latest implementation and launch gates.

## Launch languages

Eleven launch targets:
1. English
2. Mandarin Chinese
3. Hindi
4. Spanish
5. Standard Arabic
6. French
7. Bengali
8. Portuguese
9. Indonesian
10. Urdu
11. **Afghanistan Dari** (`prs-AF` / ISO 639-3 `prs`)

Afghanistan Dari is distinct from Iranian Persian/Farsi (`fa-IR` / commonly associated with `pes`) and must be evaluated separately.

## Architecture

| Layer | Technology | Responsibility |
|---|---|---|
| Static frontend | React 19, TypeScript, Vite | Browser UI hosted on GitHub Pages |
| Application API | Node.js 22, TypeScript, Fastify 5 | Authenticated documents, private file operations, rate limits and NLP proxy |
| NLP API | Python 3.12, FastAPI | Text analysis and rewrite endpoints |
| Identity | Neon Managed Better Auth | Sign-up, sign-in and browser identity |
| Database | Neon PostgreSQL | User-scoped application data |
| File storage | Private Neon Object Storage | User files, accessed through the server API |
| CI/CD | GitHub Actions | Checks and GitHub Pages deployment |
| Server hosting | Render | Application API and existing NLP service |

The browser must never receive database credentials, storage credentials or other server secrets. The static frontend calls the application API over HTTPS; the API verifies Neon bearer tokens and enforces user ownership.

**Supabase is not part of BeHuman.** Do not connect to or modify unrelated Supabase projects.

## Repository layout

- `apps/static-web/` — GitHub Pages React/Vite frontend.
- `apps/web/` — existing Next.js application retained as a rollback path.
- `services/app-api/` — Node.js/Fastify application API for the static frontend.
- `services/api/` — Python/FastAPI NLP service.
- `database/migrations/` — SQL schema migrations.
- `docs/` — API contracts, research and evaluation documentation.
- `.github/workflows/` — CI and GitHub Pages deployment workflows.

## Local development

### Static frontend

Requires Node.js 22 (Node.js 20.19+ is the minimum supported by the Vite toolchain).

```bash
cd apps/static-web
npm install
cp .env.example .env.local
npm run dev
```

Set only public browser configuration in `.env.local`:

- `VITE_API_BASE_URL` — application API base URL.
- `VITE_NEON_AUTH_URL` — Neon Auth public base URL.
- `VITE_BASE_PATH` — use `/` for the custom domain `behuman.azizlabs.tech`; the Pages workflow already sets this for production.

Never put secrets in `VITE_*` variables. For local development, the Vite dev server normally runs at http://localhost:5173.

Available scripts: `npm run dev`, `npm run typecheck`, `npm test`, `npm run build`, and `npm run preview`.

See [apps/static-web/README.md](apps/static-web/README.md) for details.

### Application API

Requires Node.js 22.

```bash
cd services/app-api
npm install
npm run dev
```

Configure the server-only variables documented in [services/app-api/README.md](services/app-api/README.md). Never expose them to the frontend. The service expects the existing `public.documents` and `public.user_files` tables; it does not run database migrations.

### NLP API

Requires Python 3.12+.

```bash
cd services/api
python -m pip install -e ".[dev]"
uvicorn behuman_api.main:app --reload
```

The local health endpoint is http://127.0.0.1:8000/health. Run tests and quality checks from the service directory using the project configuration and CI workflow.

## GitHub Pages deployment

The workflow at `.github/workflows/pages.yml` builds `apps/static-web` and deploys its `dist/` directory to GitHub Pages. The supported public frontend URL is:

**https://behuman.azizlabs.tech/**

The workflow uses `VITE_BASE_PATH=/` for this custom domain. The repository project URL `https://mati-tech.github.io/behuman/` is not a supported deployment target.

The workflow accepts these optional GitHub repository variables:
- `BEHUMAN_APP_API_URL`
- `BEHUMAN_NEON_AUTH_URL`

These are public endpoint URLs, not secrets. Do not add private API keys, database URLs, storage credentials or auth secrets as frontend build variables.

## Testing and quality

GitHub Actions runs the repository CI checks, including:
- Python API linting, typechecking, tests and build/compile checks.
- Application API typechecking and build.
- Static frontend typechecking, tests and production build.
- Legacy web checks.

Run the relevant service checks locally before opening a pull request. Never claim live integration is verified solely because a static build succeeds.

## Deployment and security gates

- The Render application API has not yet been deployed; hosted deployment and environment changes require explicit owner approval.
- Verify the correct Render and Neon accounts, the BeHuman database schema, Neon Auth issuer/JWKS, private storage endpoint and bucket before integration.
- Configure exact allowed CORS origins and Neon Auth trusted origins before browser sign-in.
- Complete adversarial API tests and end-to-end browser checks for auth, documents, file upload/download/delete and NLP proxy behavior.
- Keep the existing Render Next.js service until the replacement flow is accepted and cutover is explicitly approved.
- Never commit credentials or private user text. Do not apply hosted migrations, change DNS, create hosted resources or alter production secrets without explicit approval.
- Email verification and production SMTP configuration remain launch considerations; review the current status documents before enabling public account creation.

## Project documents

- [AGENT.md](AGENT.md) — working rules, architecture and task backlog.
- [masterplan.md](masterplan.md) — migration sequence and owner-gated actions.
- [PROJECT_STATUS.md](PROJECT_STATUS.md) — current implementation and validation status.
- [improvement.md](improvement.md) — unresolved technical findings.
- [docs/APP_API_CONTRACT.md](docs/APP_API_CONTRACT.md) — browser-to-application API contract.
- [docs/RESEARCH.md](docs/RESEARCH.md) — algorithm and research references.
