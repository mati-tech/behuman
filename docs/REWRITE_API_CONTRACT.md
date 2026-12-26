# Rewrite API contract (v1)

**Status:** Experimental deterministic baseline. No LLM, translation service, model weights or external provider is used.

## Endpoint

`POST /v1/rewrite` accepts:
- `text`: required string, 1–20,000 characters.
- `language`: required launch language code.
- `style`: `neutral`, `clear`, `concise`, `formal` or `friendly`; defaults to `neutral`.

The endpoint returns the original and candidate text, whether it changed, a status, a rule trace, a preservation report and warnings. Unknown fields and unsupported language codes are rejected.

## Baseline behavior

This first vertical slice deliberately supports only three exact English phrase substitutions:
- `clear`: “in order to” → “to”.
- `concise`: “at this point in time” → “now”.
- `friendly`: removes the formulaic prefix “Please be advised that” before a statement.

`neutral` and `formal` currently have no configured transformation and return the source unchanged. The service is not a general paraphraser and should not be marketed as production-quality humanization.

For every non-English launch language—including Afghanistan Dari (`prs-AF`)—the service returns the source unchanged with `unsupported_language`. It never translates or silently substitutes Iranian Persian/Farsi (`fa-IR` / `pes`).

## Preservation behavior

Before applying a rule, the service protects URLs, email addresses, inline code, quoted spans and numeric/date-like spans. Protected text is restored verbatim. It verifies the protected-span sequence after transformation; if that invariant fails, it returns the exact source text.

The configured rules are narrow lexical substitutions. They do not intentionally alter negation, entities or factual values. This deterministic check is not a semantic equivalence proof; it cannot detect every contextual or grammatical nuance. Treat output as a suggestion for user review.

## Privacy and safety

The endpoint does not persist, log, or send submitted text to an external provider. It does not optimize AI-detector scores and makes no claim about detector outcomes. No model or dataset licensing decision is implied by this implementation.

## Next evaluation requirements

Expand beyond English only after language-specific rules or models pass the multilingual protocol in `docs/EVALUATION_PROTOCOL.md`, with Afghanistan-based Dari reviewers for `prs-AF`. Add regression fixtures for entities, numbers, dates, quotations, negation, modality and technical terms before broadening transformations.
