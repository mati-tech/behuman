# BeHuman multilingual evaluation protocol

**Protocol version:** 1.0  
**Status:** Proposed evaluation standard; no corpus has been collected and no model has been benchmarked under this protocol.  
**Applies to:** All eleven launch language targets and every future rewrite model, prompt, or pipeline change.

## 1. Purpose and non-goals

Measure whether a revision improves clarity, fluency, coherence and requested style while preserving the source author's meaning, facts, intent and language variety.

This protocol does **not** measure or optimize AI-detector scores, promise a human classification, or treat detector evasion as quality. A model's advertised language coverage is not evidence of acceptable writing quality in that language.

Report every language and locale separately. An aggregate score must never hide a weak language result.

## 2. Language and locale matrix

| Target ID | User-facing target | Script / locale considerations | Required reviewer expertise |
|---|---|---|---|
| `en` | English | Record regional variety (e.g. en-US, en-GB) per item; do not silently normalize dialect | Fluent in the stated variety |
| `zh` | Mandarin Chinese | Record Hans/Hant and zh-CN/zh-TW/zh-SG as applicable; do not infer locale from script alone | Mandarin reader competent in the stated script/locale |
| `hi` | Hindi | Devanagari; record code-switching and regional vocabulary | Hindi-fluent reviewer |
| `es` | Spanish | Record region (e.g. es-ES, es-MX, es-419); preserve regional vocabulary | Spanish-fluent reviewer for the stated region |
| `ar` | Modern Standard Arabic | Arabic script, RTL; distinguish MSA from dialectal passages and record dialect | Arabic-fluent reviewer with MSA competence |
| `fr` | French | Record region (e.g. fr-FR, fr-CA); preserve regional conventions | French-fluent reviewer for the stated region |
| `bn` | Bengali | Record Bangladesh/West Bengal context and script conventions | Bengali-fluent reviewer |
| `pt` | Portuguese | Distinguish pt-BR and pt-PT; preserve spelling and lexical variety | Portuguese-fluent reviewer for the stated region |
| `id` | Indonesian | Bahasa Indonesia; record regional terms and code-switching | Indonesian-fluent reviewer |
| `ur` | Urdu | Urdu script, RTL; record script and code-switching | Urdu-fluent reviewer |
| `prs-AF` | Dari as used in Afghanistan | Persian-derived Arabic script; Afghanistan vocabulary, orthography and usage. Keep separate from Iranian Persian `fa-IR` / `pes` | Afghanistan-based Dari reviewer fluent in Afghan Dari; Iranian Persian review is not a substitute |

For each evaluation item, store the requested target ID, detected language, user-selected locale (if any), script, region/variety, and whether the text is mixed-language. If the item does not fit a supported target, mark it unsupported rather than silently relabeling it.

## 3. Corpus sourcing, consent and governance

### Allowed sources
- Text written specifically for evaluation by paid or volunteer contributors under a clear written evaluation consent.
- Public-domain texts whose status has been checked for the relevant jurisdiction and edition.
- Text under a license that permits the intended copying, transformation, storage and evaluation; record the exact license and attribution obligations.
- Synthetic test fixtures authored by the project team, clearly labelled as synthetic and not represented as representative human writing.

### Disallowed by default
- Private user drafts, production uploads, support conversations or account data.
- Scraped text with unclear rights, terms-of-service restrictions, or no traceable provenance.
- Personal, sensitive or confidential material without explicit, informed, purpose-specific consent and appropriate safeguards.
- Benchmark contamination: public benchmark test sets or evaluation examples must not be used as training or prompt-tuning data.

Consent for evaluation is separate from consent for model training. Evaluation participation does not grant training rights. The default is **no training use**.

### Required item-level provenance
Maintain a registry for each source and each item with:
- Stable item ID; source title/URL or contributor ID (pseudonymous where appropriate).
- Author/rights holder and acquisition date.
- Exact license or consent version, permitted uses, attribution and expiry/withdrawal terms.
- Language, locale/variety, script, genre, approximate length and synthetic/public/contributor status.
- Personal-data screening result and any redaction performed.
- Split assignment and a content hash for deduplication (do not publish private source text or identifying metadata).

Do not add an item until provenance and permitted use have been reviewed. Remove or quarantine items when rights or consent are withdrawn, subject to documented legal/retention obligations.

## 4. Dataset design and split discipline

Use varied genres: informational/expository, instructional, professional correspondence, narrative, opinion/argument and conversational text. Include short, medium and long inputs, mixed-language examples, regional vocabulary, named entities, dates, numbers, quotations, URLs, negation, modality and technical terms.

A proposed pilot is **30 source items per target language** to test annotation instructions and tooling. This is a pilot target, not a statistically representative sample. Before a model-selection decision, expand the held-out evaluation set based on observed variance and report the resulting sample size and uncertainty; do not claim a universal fixed sample size is sufficient.

- Split by source document, author/contributor and source family—not by sentence—so near-duplicates cannot cross splits.
- Keep train, development and test sets disjoint. The test set remains access-controlled and is not used for prompt/model tuning.
- Keep a separate regression suite of short, adversarial preservation fixtures; do not mix it into representative quality estimates.
- Publish counts by language, locale, genre, length band and source type. Report missing strata and sampling limitations.

## 5. Evaluation procedure

For each source item:
1. Record the original text, target language/locale, requested tone and task constraints in the controlled evaluation environment.
2. Run the exact versioned pipeline. Record model/checkpoint revision, prompt and configuration versions, decoding parameters, software revision and runtime environment.
3. Preserve the original output, candidate output, structured checks and diff. Avoid storing raw text in general application logs.
4. Randomize and blind candidate presentation for human review. Reviewers should not be told which model produced a candidate.
5. Collect independent ratings before discussion. Adjudicate material disagreements and preserve both initial and adjudicated results.
6. Record failures, abstentions, unsupported-language outcomes and timeouts; do not silently drop them from denominators.

Compare against the unchanged source and, where available, a human-edited reference. Human references are useful comparison material, not a single uniquely correct answer.

## 6. Human review rubric

Use a 1–5 ordinal scale. Reviewers must be able to select **Not assessable** and explain why.

| Dimension | 1 — Poor | 3 — Adequate | 5 — Strong |
|---|---|---|---|
| Meaning preservation | Material meaning changed or omitted | Main meaning retained; minor nuance drift | Meaning, nuance and constraints retained |
| Factual fidelity | Unsupported or contradictory facts | No major factual error; minor uncertainty | Entities, numbers, dates and claims faithfully retained |
| Fluency / naturalness | Unnatural or difficult to read | Understandable, some awkwardness | Natural for the stated locale and genre |
| Coherence | Logical relations damaged | Generally coherent | Clear flow and discourse relations |
| Style adherence | Ignores requested style or changes authorial stance | Partly follows request | Meets style request without changing intent |
| Language / locale fidelity | Wrong language or variety | Mostly correct with noticeable mismatches | Correct target language, script and locale conventions |

Reviewers separately flag critical errors: changed entity, number/date, negation, modality, quotation, URL, instruction, safety-critical meaning, or unrequested language/locale switch. A critical preservation error is a hard failure regardless of average fluency.

### Reviewer operations
- Use at least two independent reviewers per item during the pilot; use a third reviewer or adjudicator for disagreements and all critical-error cases.
- For release/model-selection evaluation, target three independent qualified reviewers per item where feasible.
- Recruit reviewers with demonstrated competence in the target language and locale. For `prs-AF`, include Afghanistan-based Afghan Dari reviewers; do not use Iranian Persian speakers as substitutes.
- Train reviewers on examples and calibration items. Record reviewer qualifications, conflicts of interest and calibration agreement.
- Do not ask reviewers to infer whether text was AI-written.

## 7. Automatic and deterministic metrics

Automatic checks support, but do not replace, human review.

| Metric | Definition / reporting |
|---|---|
| Protected-span exact retention | Percentage of source protected spans retained exactly or under an explicitly approved normalization rule |
| Entity / number / date preservation | Precision and recall of extracted protected facts; manually audit extraction errors |
| URL / quotation integrity | Exact-match rates for URLs and quoted spans |
| Language and script retention | Independent language/script identification agreement with the requested target; report mixed-language cases separately |
| Semantic similarity / entailment | Use a documented multilingual model and checkpoint; calibrate per language and report limitations, not as ground truth |
| Edit distance / change ratio | Character- and token-level change rate; descriptive only, never a quality objective alone |
| Runtime and resources | Median and p95 latency, throughput, peak memory and hardware/configuration |
| Failure / abstention rate | Count all invalid outputs, timeouts, refusals and no-op fallbacks |

Do not treat a single embedding score, language detector, readability formula or classifier as proof of semantic equivalence. Validate each automatic metric against human annotations per language before using it as a gate.

## 8. Reporting and release gates

Publish:
- Per-language and per-locale sample counts, source composition and reviewer counts.
- Mean/median and full distributions for each rubric dimension.
- Critical-error rate and category breakdown.
- Protected-span, entity/number/date, language/script, failure and abstention rates.
- Runtime/resource metrics with hardware and software versions.
- Confidence intervals (bootstrap at the source-document level where appropriate), inter-rater agreement and adjudication rate.
- Known limitations, missing varieties, uncertainty and provenance/licensing summary.

Always report the eleven targets separately, then provide a macro-average with equal language weighting. A micro-average may be supplementary but must not replace the per-language results.

A candidate must not be enabled for a target language if it has unresolved critical preservation failures, inadequate qualified review, unverified data rights, or performance below a pre-registered threshold. Set thresholds before opening the held-out test set; document the rationale and obtain product/research review. If evidence is insufficient, label the language experimental or disable rewriting while keeping analysis/manual editing available.

## 9. Reproducibility and change control

Version this protocol and the language matrix. Every evaluation run must identify:
- Protocol version and dataset snapshot/hash.
- Model/checkpoint and tokenizer revisions, licenses and model cards.
- Prompt/configuration, code commit and dependency lock.
- Hardware, runtime and random seeds where applicable.
- Annotation instructions, reviewer cohort and analysis script revision.

Any change to model, prompt, decoding, preprocessing, protected-span rules or postprocessing requires a new run on the held-out regression suite. Never tune on the final test set.

## 10. Privacy and publication

Use access-controlled evaluation storage. Keep identifiers separate from text, restrict access to authorized reviewers, define retention and deletion windows before collection, and encrypt data in transit and at rest. Publish aggregate metrics and synthetic examples by default. Publish source text only when its license/consent explicitly allows it.

No user text enters a benchmark or training set without separate, explicit opt-in. Never include secrets, private drafts or identifying details in issues, logs, examples or public reports.
