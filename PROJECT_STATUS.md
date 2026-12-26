# Project Status

**Last updated:** 2026-12-26

## Snapshot
BeHuman repository bootstrap is underway. The repository was empty at start; there were no pre-existing commits, source files or open PRs. The filled owner masterplan and initial CI workflow were added to main; the T-01 branch has been synchronized with latest main. Bootstrap implementation is on `docs/T-01-bootstrap` in [PR #1](https://github.com/mati-tech/behuman/pull/1).

## What works
- Filled `masterplan.md`, mission, stack decision, collaboration rules, eight-task backlog and research shortlist are documented.
- Minimal FastAPI `/health` endpoint is implemented.
- GitHub Actions CI passed on PR #1: Ruff lint, Ruff format, mypy, pytest and Python compile check.
- A local smoke test of the health endpoint also passed (1 test).

## In flight
- **T-01:** Repository bootstrap (agent-gpt-6), awaiting owner review and merge. See `AGENT.md` §8.
- **Language scope:** Eleven launch targets are now specified. Afghanistan Dari (`prs-AF`, ISO 639-3 `prs`) is an additional target and is explicitly distinct from Iranian Persian/Farsi (`fa-IR` / `pes`).

## Blocked on owner
- Confirm launch-language priority if it differs from the ten-language speaker-ranking baseline; Afghanistan Dari has been added as an explicit owner-requested eleventh target.
- Confirm product direction for account creation, storage and pricing before those features are implemented.
- Explicit approval required before hosted infrastructure, paid services, deployments, secrets, or production data operations.

## Next
Review and merge PR #1. Then define multilingual evaluation and preservation tests (T-02), including Afghanistan Dari-specific fixtures and reviewer criteria, before selecting a production model.
