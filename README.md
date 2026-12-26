# BeHuman

BeHuman is an open-source, multilingual writing-quality platform. It analyzes text and helps people revise AI-assisted drafts into clear, natural, coherent writing while preserving meaning, facts, and the author's intent.

> **Responsible-use principle:** BeHuman improves writing quality. It does not promise to evade AI detectors, guarantee a human classification, or conceal authorship where disclosure is required.

## Project status

The project is in its bootstrap phase. See [PROJECT_STATUS.md](PROJECT_STATUS.md) and [AGENT.md](AGENT.md) before contributing.

## Planned capabilities

- Multilingual text analysis with explainable writing signals.
- Language-aware rewriting with adjustable tone and formality.
- Meaning, entity, number, and language-preservation checks.
- Side-by-side diffs and transparent revision traces.
- Evaluation across ten launch languages.

## Planned stack

- Web: Next.js, TypeScript, Tailwind CSS.
- NLP API: Python, FastAPI, Hugging Face ecosystem.
- Data and auth: Supabase (Postgres/Auth), introduced only when needed.
- Quality: Vitest, pytest, Ruff, mypy, GitHub Actions, Docker.

## Development

The runnable API and exact commands will be documented here as the first implementation lands. For now, read [AGENT.md](AGENT.md) for the architecture and task plan.

## Research references

See [docs/RESEARCH.md](docs/RESEARCH.md) for open-source projects and research informing the design. BeHuman will implement its own pipeline and will not copy third-party code or model weights without verifying their licenses and provenance.
