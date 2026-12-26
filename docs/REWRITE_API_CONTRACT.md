# Rewrite API contract (v1)

**Status:** Experimental. A deterministic baseline runs by default (no LLM or external provider). An optional, provider-neutral model-backed path can be enabled by an operator via environment variables; see "Optional model-backed path" below.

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

## Optional model-backed path

A provider-neutral model path is available but **disabled by default**. It activates only when `REWRITE_API_KEY` and `REWRITE_MODEL` are set, and it calls any OpenAI-compatible chat-completions endpoint (Groq, OpenRouter, Cloudflare Workers AI, the Neon AI Gateway, Google's OpenAI-compatible endpoint, and similar). Configuration is entirely through environment variables:

- `REWRITE_API_KEY` — provider API key (required to enable the path).
- `REWRITE_MODEL` — model identifier, e.g. an open-weight model such as Llama 3.3 70B or Qwen3 (required to enable the path).
- `REWRITE_API_BASE` — base URL of the provider; defaults to Groq's OpenAI-compatible endpoint.
- `REWRITE_TIMEOUT` — request timeout in seconds (default 25).
- `REWRITE_MAX_CHARS` — inputs longer than this skip the model path and use the baseline (default 8000).

When enabled, the model path runs first. Every candidate must pass conservative **preservation gates** before it is accepted:
- the set of numeric/date/time tokens must be identical to the source;
- the set of URLs and email addresses must be identical to the source;
- the length ratio must stay within 0.5×–2.0× of the source;
- the non-ASCII letter ratio must stay close to the source, rejecting gross language switches.

If the model is unavailable, errors, or any gate fails, the service falls back to the deterministic baseline (which may itself be a safe no-op). Model-backed responses report `method: "llm"` and `preservation.no_external_generation: false`; deterministic responses report `method: "deterministic"`. The prompt instructs the model to keep the same language and preserve all facts, and explicitly forbids attempting to evade AI-detection tools.

Operators should choose a provider that does not train on submitted prompts, to honor the privacy commitment below.

## Privacy and safety

By default the endpoint does not persist, log, or send submitted text to any external provider. When the optional model-backed path is enabled by an operator, submitted text is sent to the configured provider solely to generate the rewrite; choose a no-training provider accordingly. The service does not optimize AI-detector scores and makes no claim about detector outcomes. No model or dataset licensing decision is implied by this implementation.

## Next evaluation requirements

Expand beyond English only after language-specific rules or models pass the multilingual protocol in `docs/EVALUATION_PROTOCOL.md`, with Afghanistan-based Dari reviewers for `prs-AF`. Add regression fixtures for entities, numbers, dates, quotations, negation, modality and technical terms before broadening transformations.
