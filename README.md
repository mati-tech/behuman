# BeHuman

BeHuman is an open-source, multilingual writing-quality platform. It helps people revise AI-assisted drafts while preserving meaning, facts and author intent.

> **Responsible use:** BeHuman improves writing quality. It does not promise detector evasion or a guaranteed human classification.

## Project status

T-06 is under active development on `feat/T-06-web-app`. The app uses Neon for accounts, Postgres and private file storage, with Render as the hosting target. No Render services have been created or deployed. Read [AGENT.md](AGENT.md), [improvement.md](improvement.md) and [PROJECT_STATUS.md](PROJECT_STATUS.md) before contributing.

## Languages

Eleven launch targets: English, Mandarin Chinese, Hindi, Spanish, Standard Arabic, French, Bengali, Portuguese, Indonesian, Urdu, and **Afghanistan Dari**.

**Afghanistan Dari** (`prs-AF` / ISO 639-3 `prs`) is distinct from Iranian Persian/Farsi (`fa-IR` / commonly associated `pes`). It has separate evaluation fixtures and Afghanistan Dari human review.

## Architecture

- Web: Next.js 16, React 19 and TypeScript.
- NLP API: Python 3.12 and FastAPI.
- Accounts: Neon Managed Better Auth.
- Database: Neon PostgreSQL through the Neon serverless driver.
- Files: private Neon Object Storage bucket `behuman-user-files`, accessed only by the server.
- Hosting: Render Blueprint with separate web and API services in Frankfurt.
- Quality: Vitest, pytest, Ruff, mypy and GitHub Actions.
- Pricing: deferred.

The dedicated Neon project `behuman` was created in AWS Frankfurt with PostgreSQL 17. Neon Auth and the private storage bucket are provisioned. The SQL migration is committed under `database/migrations/` but has not been applied to the hosted database. Credentials are not stored in GitHub.

**Supabase is not part of BeHuman.** Do not connect to or modify any unrelated Supabase project.

## Web quick start

Requires Node.js 20.19+ and BeHuman Neon environment values. Copy `apps/web/.env.example` to `apps/web/.env.local`; set `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET`, `DATABASE_URL` and the four `AWS_*` storage values. Apply `database/migrations/202612260001_initial_schema.sql` to the BeHuman Neon project after review.

```bash
cd apps/web
npm install
npm run dev
```

Open http://localhost:3000.

## API quick start

Requires Python 3.12+.

```bash
cd services/api
python -m pip install -e ".[dev]"
uvicorn behuman_api.main:app --reload
```

Open http://127.0.0.1:8000/health.

## Deployment

The root `render.yaml` defines the intended Render web and API services. It is configuration only: no Render Blueprint has been created or approved, and no deployment has been triggered. Before deployment, configure the Neon pooled database connection and branch-scoped storage credentials as Render environment variables. Generate `NEON_AUTH_COOKIE_SECRET` in Render; never commit it. The Blueprint disables automatic deploys, so deployments remain manual. Once Render assigns the public web URL, add that origin to Neon Auth's trusted origins before testing sign-in. The provisioned Auth configuration currently has email verification disabled; before public launch, configure a production SMTP provider and enable email verification.

The Neon infrastructure policy is recorded in `neon.ts`. Do not run `neon deploy` or apply the SQL migration to the hosted project without owner approval.

See [docs/RESEARCH.md](docs/RESEARCH.md) for algorithm references. Read [AGENT.md](AGENT.md) before contributing.
