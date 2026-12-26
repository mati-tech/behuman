# NLP API contract (v1)

**Status:** Deterministic baseline; no trained language-identification or rewrite model is integrated.

## Endpoint
POST /v1/analyze accepts JSON with:
- text: required string, 1–20,000 characters.
- language: optional explicit launch target: en, zh, hi, es, ar, fr, bn, pt, id, ur, or prs-AF.
- locale: optional user-supplied locale label, retained as request context only; it is not guessed or validated until a locale registry is added.

Unknown fields and unsupported language codes are rejected. The endpoint does not rewrite, store, log, or send text to an external provider.

## Detection policy
- Explicit user selection is authoritative but does not prove that the text matches the selection.
- Han, Devanagari and Bengali scripts provide tentative hints, not locale-level identification.
- Latin-script identification uses a small stopword heuristic and often abstains.
- Arabic-derived script is intentionally ambiguous between Arabic, Urdu and Afghan Dari (prs-AF). The API returns candidate codes and requests explicit selection rather than conflating Afghan Dari with Iranian Persian (fa-IR / pes).
- Short, mixed, unsupported and ambiguous inputs return an uncertain result. Confidence is a heuristic signal, not a calibrated probability.

Do not use this baseline as a production language gate. Replace or augment it only after per-language evaluation against the multilingual evaluation protocol, including Afghanistan-based Dari reviewers.

## Response
The response includes version, language result, confidence, method, candidates, review flag, mixed-script flag, document counts, paragraph and sentence segments, and warnings. Segmentation is punctuation-based and intentionally lightweight; abbreviations, quotations and language-specific sentence conventions require later evaluation.

## Safety and compatibility
The analysis path is non-generative and preserves the input. It does not infer a locale, translate text, optimize detector scores or guarantee semantic equivalence. Future rewrite endpoints must add protected-span and factual-preservation checks before exposing candidate generation.
