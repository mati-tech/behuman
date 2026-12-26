# Recommendations

> Review of `mati-tech/behuman` as of 2026-12-26 (main at `ba450d1`, plus the open
> `feat/T-04-faithful-rewrite-baseline` branch). This file contains proposals only. Nothing here
> changes the backlog until the owner accepts it; accepted items should be moved into
> `AGENT.md` §8 as tasks.

## 1. Where the project stands

**What exists:**
- **Planning:** clear masterplan, AGENT.md, backlog, evaluation protocol and risk register (`improvement.md`).
- **Web app:** a Next.js scaffold with an editor, Neon Auth, a user-scoped database layer and private uploads. It is not deployed, and the hosted migration is not applied.
- **API:** a FastAPI service with `/health` and `/v1/analyze`. The analyze endpoint counts words, sentences and paragraphs, and detects the language with a user override.
- **Rewrite baseline (T-04 branch):** three English regex rules, for example "in order to" → "to", with protected spans for URLs, e-mails, quotes and numbers. It is a safe placeholder, not a rewriter.

**Size:** about 650 lines of application code in 10 commits.

**Strengths:**
- A responsible position on AI detectors: the product promises no evasion.
- Honest documentation of risks.
- Afghanistan Dari (`prs-AF`) is treated as its own language, not as Iranian Persian.

## 2. Main concerns

| # | Concern | Why it matters |
|---|---|---|
| C-1 | The core product (real rewriting) does not exist yet | Users judge the product only by rewrite quality |
| C-2 | The model plan relies on mT5 | mT5 is not instruction-tuned and paraphrases poorly. Self-hosting any model will not fit a free 512 MB Render instance. |
| C-3 | 11 launch languages | Each language needs test data and native reviewers, so quality in any one language will take months |
| C-4 | Crowded market (Grammarly, QuillBot, Wordtune, many "humanizer" tools) | "Better writing in many languages" alone is not a differentiator |
| C-5 | `masterplan.md` on `main` still names Supabase | Contradicts the Neon decision (the T-04 branch already fixes this) |
| C-6 | Free hosting limits | Render free instance hours are shared across all free services in one account |

## 3. Recommendations

### R-1 — Generate rewrites with a hosted LLM behind a provider adapter
- Use an instruction-tuned model through an API (for example Claude, GPT, Gemini or Qwen) instead of training or self-hosting mT5.
- Keep the adapter provider-neutral, as AGENT.md already intends:
  - one `RewriteProvider` interface;
  - a fake provider for tests;
  - per-user and monthly cost caps;
  - no raw user text in logs.
- Self-hosted open models can come later, if cost or privacy requires them.

### R-2 — Make the fact-preservation checker the product's core value
- **Promise:** *"Rewrites that are checked not to change your facts."*
- **What to build (T-05):**
  - extract names, numbers, dates, quotations, URLs, negation and modal verbs from the source text;
  - compare them with each candidate rewrite;
  - reject or flag any candidate that changes them;
  - show the diff with a reason for each change.
- This is deterministic and testable, and it can be built now, before any model is chosen.

### R-3 — Narrow the launch to three languages for one audience
- **Launch with English, Afghanistan Dari and Russian.**
- **Russian is not in the current list**, but it is the main need of Afghan and Central Asian students and professionals living in Russia. They write coursework, theses, CVs and official letters in Russian, which is not their first language.
- Keep the other eight languages as later targets. Enable each one only after it passes the evaluation protocol.

### R-4 — Features for that audience
- **Keep my voice:**
  - the user pastes 2–3 of their own texts, and rewrites follow their style;
  - the style profile is stored only with consent.
- **Academic mode:**
  - formal Russian or English register and consistent terminology;
  - GOST-style wording for Russian university papers;
  - flags informal phrases.
- **Explain every change:** a short "why" next to each edit, so users learn instead of just copying.
- **Honest limits:** the product never claims to bypass plagiarism or AI detectors. This matches IMP-004.

### R-5 — Ship a Telegram bot as the first channel
- The target communities use Telegram daily. A bot that calls `/v1/rewrite` is much cheaper to build and test than the full web app.
- Use it to collect real feedback (with consent) before investing more in the web editor.
- Keep the web app for long documents, history and uploads.

### R-6 — Pricing (when the owner decides)
- **Free:** short texts with a daily limit.
- **Paid:** a low monthly student plan for long documents, academic mode and style profiles.
- **Organisations:** student associations can offer access to their members.

### R-7 — Housekeeping
- **Fix C-5:** merge the T-04 branch, or correct `masterplan.md`.
- **Budget hosting:** confirm free-tier limits before creating Render services, or plan one small paid instance for the API.

## 4. Proposed backlog changes

| Proposed task | Summary | Depends on |
|---|---|---|
| T-09 | `RewriteProvider` adapter + fake provider + cost caps (R-1) | owner chooses provider and budget |
| T-05 (reprioritise first) | Fact-preservation checker and diff reasons (R-2) | — |
| T-10 | Add Russian (`ru`) to the language matrix and evaluation protocol; set the launch scope to `en`, `prs-AF`, `ru` (R-3) | owner approval |
| T-11 | Academic mode and "keep my voice" style profile (R-4) | T-09, T-05 |
| T-12 | Telegram bot client for `/v1/rewrite` (R-5) | T-09, bot token from owner |

**Suggested order:** T-05 → T-09 → T-10 → T-12 → T-11 → T-06 completion → T-07.
