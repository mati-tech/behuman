# Research and Algorithm Notes

**Last reviewed:** 2026-12-26

This is a research shortlist, not an endorsement of detector-evasion claims. We study published code and documented techniques, independently implement our pipeline, and verify exact licenses for every artifact before reuse.

## Candidate projects

| Project | License / scope | Useful ideas | Limitations for BeHuman |
|---|---|---|---|
| [lynote-ai/humanize-text](https://github.com/lynote-ai/humanize-text) | Repository metadata reports MIT; Python humanization pipeline | Multiple rewrite passes, document-structure pass, configurable tiers, traceable intermediate outputs, faithfulness checks | Translation hops can introduce semantic drift; API keys / external services in parts of its pipeline; detector scores are not an acceptable product objective |
| [google-research/multilingual-t5](https://github.com/google-research/multilingual-t5) | Apache-2.0 repository; mT5 pretrained on mC4 across 101 languages | Broad multilingual text-to-text foundation and reproducible research | Pretraining coverage is not proof of paraphrase quality; requires per-language fine-tuning/evaluation and deployment benchmarking |
| [GoHumanize-ai/gohumanize-open-humanizer](https://github.com/GoHumanize-ai/gohumanize-open-humanizer) | Apache-2.0 code/model; released dataset CC-BY 4.0 per project README | Transparent data preparation, training, held-out evaluation and model card | Released model is English-focused; published evaluation itself identifies meaning/number retention as an area to measure |
| [thompsonb/prism](https://github.com/thompsonb/prism) | MIT | Multilingual NMT-based paraphrase research; techniques to avoid trivial self-translation copies | Research code/model is older; verify checkpoint availability, dependencies and language-specific performance before adoption |
| [prithivirajdamodaran/styleformer](https://github.com/prithivirajdamodaran/styleformer) | Verify current license before reuse | Controllable style transfer (formal/casual, active/passive) | Primarily English-oriented; not a multilingual production foundation without further work |

## Recommended BeHuman algorithm

### A. Analyze before rewriting
1. Validate input size and encoding.
2. Detect language and script; allow explicit user override.
3. Segment into document, paragraph and sentence structure.
4. Identify protected spans: names, dates, numbers, citations, URLs, quotations, code, domain terms, negation and modal verbs.
5. Build a source meaning map / constraints list.

### B. Generate controlled candidates
1. Ask a language-aware model to revise for the selected tone and readability target.
2. Apply document-level structure improvements only when they preserve rhetorical intent.
3. Generate a small number of alternatives with distinct but bounded edit strategies.
4. Keep language and locale fixed unless the user explicitly requests translation.
5. Record model, prompt version, parameters and intermediate transformations for reproducibility (never log raw text by default).

### C. Validate and select
1. Hard checks: language/script, protected entities, numeric/date fidelity, quotation and URL fidelity.
2. Semantic checks: multilingual embedding similarity plus entailment/contradiction checks where reliable.
3. Quality checks: grammar, fluency, coherence, repetition, readability and requested tone.
4. Reject candidates with unsupported additions, omissions or contradictions.
5. Rank only candidates that pass preservation gates; show uncertainty and a diff.
6. If no candidate passes, return the original and explain that a safe rewrite was not found.

### D. Evaluate responsibly
- Use licensed or consented source texts and human-edited references.
- Keep train, validation and test sources disjoint.
- Score each language and locale separately.
- Evaluate meaning preservation, factual consistency, fluency, coherence, style adherence, edit distance, latency and resource use.
- Use qualified human reviewers; report sample sizes and uncertainty.
- Do not optimize against commercial AI detectors or advertise a guaranteed detector result.

## Launch language set

Initial priority list from the 2026 total-speaker ranking, expanded with the owner's explicit Afghanistan Dari requirement:
1. English (en)
2. Mandarin Chinese (zh; specify simplified/traditional locale)
3. Hindi (hi)
4. Spanish (es; region-aware)
5. Standard Arabic (ar; RTL and regional dialects are separate follow-up work)
6. French (fr; region-aware)
7. Bengali (bn)
8. Portuguese (pt; Brazil/Portugal variants)
9. Indonesian (id)
10. Urdu (ur; RTL and script handling)
11. **Dari — Afghanistan (prs-AF; ISO 639-3: prs)**

**Important distinction:** The Dari target is the variety used in Afghanistan. Do not label it Iranian Persian/Farsi or use Iranian Persian (fa-IR / commonly ISO 639-3 pes) as a substitute. Keep Afghan Dari separate in language detection, user-facing language selection, model evaluation and reviewer recruitment. Where models expose only a broad Persian label, require explicit validation with Afghanistan Dari speakers before claiming Dari support.

The first ten languages follow the referenced speaker-ranking source; Afghanistan Dari is an additional owner-requested launch target and is not being presented as a top-ten ranking result. Speaker rankings are not a proxy for available training data or model quality.

Source for the first-ten prioritization: [2026 ranking using Ethnologue data](https://www.visualcapitalist.com/ranked-the-worlds-most-spoken-languages-in-2026/).

## Reading list
- Xue et al., *mT5: A massively multilingual pre-trained text-to-text transformer*, NAACL 2021: https://aclanthology.org/2021.naacl-main.41/
- Prism repository and paraphrasing notes: https://github.com/thompsonb/prism
- Lynote pipeline documentation: https://github.com/lynote-ai/humanize-text
- GoHumanize training/evaluation pipeline: https://github.com/GoHumanize-ai/gohumanize-open-humanizer

## Adoption checklist
Before adding a model or dataset, record its exact version/revision, license, model card, source URL, language/script support, training data provenance, known limitations, hardware requirements and evaluation results. No model is approved solely because its repository is public.
