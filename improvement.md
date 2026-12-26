# Open Findings

Only unresolved bugs, technical debt and risks belong here. Remove findings when fixed; this is not a changelog.

## IMP-001 — Multilingual quality is unproven
- **Severity:** High
- **Where:** Planned NLP/model pipeline
- **Finding:** A model's advertised language coverage does not establish rewriting quality for each language, dialect or script. Afghanistan Dari (`prs-AF`) must be evaluated independently; Iranian Persian/Farsi performance is not a valid substitute.
- **Fix idea:** Build a per-language human-reviewed benchmark and report quality separately before enabling a language in production. Include Afghanistan Dari reviewers and Afghanistan-specific usage examples.
- **Status:** Open

## IMP-002 — Meaning drift during rewriting
- **Severity:** High
- **Where:** Candidate generation and evaluation
- **Finding:** Paraphrasing and translation can change named entities, numbers, dates, negation, quotations, modality or technical meaning.
- **Fix idea:** Protect critical spans, run factual/semantic checks, preserve source/output diffs, and reject low-confidence candidates.
- **Status:** Open

## IMP-003 — Model and dataset licensing/provenance
- **Severity:** High
- **Where:** Research and training pipeline
- **Finding:** Open-source code does not automatically grant rights to model weights or training data; language coverage and commercial terms vary.
- **Fix idea:** Maintain a model/data registry with SPDX license, model card, source, terms, language coverage and approval before adoption.
- **Status:** Open

## IMP-004 — Detector scores are unreliable product targets
- **Severity:** High
- **Where:** Product positioning and evaluation
- **Finding:** AI-text detectors are probabilistic and can produce false positives/negatives. Optimizing to evade them can harm quality and invite misuse.
- **Fix idea:** Optimize for clarity, fluency, author intent and preservation. Explain uncertainty and never guarantee detector outcomes.
- **Status:** Open

## IMP-005 — User text privacy and retention policy not implemented
- **Severity:** High
- **Where:** Future API, logs and persistence
- **Finding:** Drafts may contain sensitive or unpublished information.
- **Fix idea:** Avoid logging raw text, minimize retention, document deletion, and require explicit opt-in before any training use.
- **Status:** Open

## IMP-006 — Hosted auth, database and storage flows need end-to-end verification
- **Severity:** High
- **Where:** T-06 Neon integration and Render deployment
- **Finding:** Neon Auth and the private bucket are provisioned, but the application integration, database migration and Render environment are not yet exercised end-to-end.
- **Fix idea:** Apply the reviewed schema after owner approval; configure Render secrets without committing them; verify sign-up, sign-in, session restoration, user-scoped drafts and private uploads.
- **Status:** Open

- **Additional production gate:** Add the assigned Render origin to Neon Auth trusted origins and enable email verification after configuring a production SMTP provider.

- **Auth route protection:** Next.js 16 route proxy must be present in addition to per-action/per-route session checks. Added `apps/web/proxy.ts`; CI and end-to-end session restoration still need verification against the hosted Neon branch.
