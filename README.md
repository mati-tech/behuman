# BeHuman

BeHuman is an open-source, multilingual writing-quality platform. It analyzes text and helps people revise AI-assisted drafts into clear, natural, coherent writing while preserving meaning, facts, and the author's intent.

> **Responsible-use principle:** BeHuman improves writing quality. It does not promise to evade AI detectors, guarantee a human classification, or conceal authorship where disclosure is required.

## Project status

The project is moving from bootstrap into application development. The web app is being built with Supabase Auth for accounts, Postgres for user data and Supabase Storage for private files. Pricing and billing are deferred. Read [AGENT.md](AGENT.md), [improvement.md](improvement.md) and [PROJECT_STATUS.md](PROJECT_STATUS.md) before contributing.

## Planned capabilities

- Multilingual text analysis with explainable writing signals.
- Language-aware rewriting with adjustable tone and formality.
- Meaning, entity, number, and language-preservation checks.
- Side-by-side diffs and transparent revision traces.
- Eleven launch language targets: English, Mandarin Chinese, Hindi, Spanish, Standard Arabic, French, Bengali, Portuguese, Indonesian, Urdu, and **Afghanistan Dari**.

**Dari support means Dari as used in Afghanistan (prs-AF / ISO 639-3 `prs`), not Iranian Persian/Farsi (fa-IR / commonly associated with `pes`).** Dari will have its own language/locale selection, evaluation fixtures, and Afghanistan Dari human review. We will not assume that Iranian Persian model performance or wording is suitable for Afghan Dari.

## Architecture

- **Web:** Next.js 15, React, TypeScript and responsive CSS.
- **NLP API:** Python, FastAPI, Hugging Face ecosystem.
- **Data/auth/storage:** Supabase Auth, Postgres and private Storage are the chosen services. Hosted resources are not yet provisioned.
- **Quality:** Vitest, pytest, Ruff, mypy, GitHub Actions.
- **Pricing:** Deferred; no billing or subscriptions in the current build scope.
- **Packaging:** Docker.

## Web app quick start

Requires Node.js 20+ and a Supabase project. Copy `apps/web/.env.example` to `apps/web/.env.local`, then set the Supabase project URL and anon key. Apply the SQL migration in `supabase/migrations/` to your Supabase project only after reviewing it.

```bash
cd apps/web
npm install
npm run dev
```

Open http://localhost:3000. The web CI runs lint, typecheck, language-policy tests and a production build.

## API quick start

Requires Python 3.12+.

```bash
cd services/api
python -m pip install -e ".[dev]"
uvicorn behuman_api.main:app --reload
```

Open http://127.0.0.1:8000/health for the health endpoint.

Run checks from `services/api`:

```bash
ruff check .
ruff format --check .
mypy src
pytest
python -m compileall -q src
```

Build the API container from the repository root:

```bash
docker build -t behuman-api -f services/api/Dockerfile services/api
```

## Research

See [docs/RESEARCH.md](docs/RESEARCH.md) for open-source references and the proposed algorithm. BeHuman will implement its own pipeline and will not copy third-party code or model weights without verifying licenses and provenance.

## Contributing

Read [AGENT.md](AGENT.md) first. Use one task per branch and PR, Conventional Commits, and update the coordination Markdown files in place.
