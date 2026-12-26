# MASTERPLAN

> Read `AGENT.md`, `improvement.md` and `PROJECT_STATUS.md` before work. The owner-provided project decisions in `AGENT.md` override generic defaults below.

## Project inputs
- **Project:** BeHuman, an open-source multilingual writing-quality and faithful rewriting platform.
- **Repository:** `mati-tech/behuman`
- **Owner:** `mati-tech`
- **Confirmed stack:** Next.js + TypeScript web app; Python + FastAPI NLP API; Neon Postgres, Neon Managed Better Auth and private Neon Object Storage; Render hosting; Docker and GitHub Actions. Pricing/billing is deferred.

## Collaboration protocol
- One backlog task (T-XX) per branch and PR.
- Check current `main` and open PRs before starting a task.
- Claim the task in `AGENT.md` §8 before implementation.
- Use Conventional Commits and focused, grouped changes.
- Run lint, typecheck, tests and build; CI must be green before merge.
- Keep coordination documents current in place; do not append status logs.

## Owner-gated actions
Do not apply hosted database migrations, create or modify hosted Render resources, deploy, alter DNS/secrets, spend money, enable paid services, delete data, force-push, or rewrite published history without explicit owner approval. The owner has authorized merging the current task PRs after green CI; that does not authorize deployment or hosted migrations.

## Security and product principles
- Never commit credentials or private user text.
- Treat user drafts as private; no training use without explicit opt-in.
- Scope all user data by authenticated user ID.
- Preserve entities, numbers, dates, quotes, links, negation, modality and technical terms.
- Prefer deterministic no-op/refusal to unsafe transformation.
- Do not optimize for detector evasion or promise detector outcomes.
- Afghanistan Dari (`prs-AF`) is distinct from Iranian Persian/Farsi (`fa-IR` / `pes`); use Afghanistan-based Dari reviewers for evaluation.

## Definition of done
Task-specific tests, lint, typecheck, build, green CI, updated docs, clear PR description, and merge after owner authorization.
