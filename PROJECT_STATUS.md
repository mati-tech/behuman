# Project Status

**Last updated:** 2026-12-26

## Snapshot
- T-01 bootstrap is merged to main via PR #1.
- T-06 web application and Neon/Render integration scaffold are proposed in PR #2 (open; latest known CI green). No migration has been applied and no Render service has been created.
- T-02 multilingual evaluation policy is proposed in PR #3 (open; CI run #51965164352 passed).

## What works
- FastAPI health endpoint and GitHub Actions checks.
- Next.js writing workspace and Neon integration code are proposed in PR #2; hosted end-to-end flows remain unverified.
- Eleven launch language targets and separate Afghanistan Dari policy are documented in PR #3.
- T-03 adds a deterministic POST /v1/analyze contract with explicit language override, conservative language hints, uncertainty reporting and basic segmentation.

## In flight
- T-02: Evaluation protocol and language policy — PR #3, CI passed.
- T-03: NLP API contracts and conservative language identification — feat/T-03-nlp-contracts.

## Owner gates
- PRs #2 and #3 require owner review; do not merge without approval.
- Hosted Neon migration, Render Blueprint sync, service creation, secrets and deployment require explicit owner approval.
- No production model is selected; heuristic language identification is not production-grade.
