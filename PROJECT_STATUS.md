# Project Status

**Last updated:** 2026-12-26

## Snapshot
T-01 repository bootstrap is complete and merged into `main` via [PR #1](https://github.com/mati-tech/behuman/pull/1) (squash merge `d9c64cb3a78de85fa57a8c7dd1ee47349ce57c34`). The PR head's latest GitHub Actions CI run passed before merge.

## What works
- Filled `masterplan.md`, mission, stack decision, collaboration rules, eight-task backlog and research shortlist are documented.
- Minimal FastAPI `/health` endpoint is implemented.
- GitHub Actions CI passed on the final PR head: Ruff lint, Ruff format, mypy, pytest and Python compile check.
- A local smoke test of the health endpoint also passed (1 test).
- Eleven launch targets are specified. Afghanistan Dari (`prs-AF`, ISO 639-3 `prs`) is an additional target and is explicitly distinct from Iranian Persian/Farsi (`fa-IR` / `pes`).

## In flight
- No implementation task is currently in progress.
- **T-02:** Multilingual benchmark and language policy is next. Include Afghanistan Dari-specific fixtures and Afghanistan-based reviewer criteria.

## Blocked on owner
- Confirm product direction for account creation, storage and pricing before those features are implemented.
- Explicit approval required before hosted infrastructure, paid services, deployments, secrets, or production data operations.

## Next
Start T-02 on its own branch: define the locale/script matrix, evaluation corpus policy, human-review rubric and baseline metrics for all eleven launch languages. Do not select a production model until per-language evaluation requirements are clear.
