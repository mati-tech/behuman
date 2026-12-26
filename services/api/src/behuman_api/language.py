"""Conservative, dependency-free language identification heuristics."""

import unicodedata
from collections import Counter
from typing import Literal

from behuman_api.schemas import LANGUAGE_LABELS, LanguageAnalysis, LanguageCode

_LATIN_HINTS: dict[LanguageCode, set[str]] = {
    "en": {"the", "and", "is", "are", "with", "this", "that", "for"},
    "es": {"el", "la", "los", "las", "que", "para", "con", "una"},
    "fr": {"le", "la", "les", "des", "une", "est", "avec", "pour"},
    "pt": {"o", "a", "os", "as", "uma", "que", "com", "para"},
    "id": {"yang", "dan", "ini", "itu", "untuk", "dengan", "pada"},
}


def _script_counts(text: str) -> Counter[str]:
    counts: Counter[str] = Counter()
    for char in text:
        # Unicode punctuation must not be mistaken for a second writing system.
        if unicodedata.category(char).startswith("P"):
            continue
        name = unicodedata.name(char, "")
        for marker, script in (
            ("LATIN", "Latin"),
            ("CJK", "Han"),
            ("IDEOGRAPH", "Han"),
            ("HIRAGANA", "Japanese"),
            ("KATAKANA", "Japanese"),
            ("DEVANAGARI", "Devanagari"),
            ("BENGALI", "Bengali"),
            ("ARABIC", "Arabic"),
        ):
            if marker in name:
                counts[script] += 1
                break
    return counts


def identify_language(text: str, override: LanguageCode | None = None) -> LanguageAnalysis:
    """Identify obvious script/lexical cases and abstain on ambiguous samples."""
    counts = _script_counts(text)
    active = {script for script, count in counts.items() if count > 0}
    mixed = len(active) > 1
    if override is not None:
        return LanguageAnalysis(
            detected_language=override,
            requested_language=override,
            label=LANGUAGE_LABELS[override],
            confidence=1.0,
            method="explicit_override",
            needs_review=False,
            mixed_script=mixed,
            candidates=[override],
            note=(
                "Language follows the user's explicit selection; "
                "content was not independently verified."
            ),
        )
    if not text.strip() or sum(counts.values()) < 3:
        return _abstain(mixed, "Sample is empty or too short for reliable language identification.")
    if "Japanese" in active:
        return _abstain(
            mixed,
            "Japanese script detected, but Japanese is outside the supported launch targets.",
        )
    if active == {"Han"}:
        return _identified(
            "zh",
            0.78,
            "script_heuristic",
            mixed,
            "Han script suggests Chinese; script alone cannot determine locale or variant.",
        )
    if active == {"Devanagari"}:
        return _identified(
            "hi",
            0.72,
            "script_heuristic",
            mixed,
            "Devanagari suggests Hindi, but other languages also use this script.",
        )
    if active == {"Bengali"}:
        return _identified(
            "bn",
            0.78,
            "script_heuristic",
            mixed,
            "Bengali script suggests Bengali; regional variety is not inferred.",
        )
    if "Arabic" in active:
        return LanguageAnalysis(
            detected_language=None,
            requested_language=None,
            label=None,
            confidence=0.35,
            method="ambiguous",
            needs_review=True,
            mixed_script=mixed,
            candidates=["ar", "ur", "prs-AF"],
            note=(
                "Arabic-derived script is shared by Arabic, Urdu and Afghan Dari; "
                "select the intended language."
            ),
        )
    if active == {"Latin"}:
        words = {word.strip(".,!?;:()[]{}'").lower() for word in text.split()}
        scores = {code: len(words & hints) for code, hints in _LATIN_HINTS.items()}
        ranked = sorted(scores.items(), key=lambda item: item[1], reverse=True)
        if ranked[0][1] >= 2 and ranked[0][1] > ranked[1][1]:
            return _identified(
                ranked[0][0],
                0.58,
                "lexical_heuristic",
                mixed,
                "Preliminary stopword heuristic only; confirm language and locale.",
            )
        return _abstain(
            mixed,
            "Latin-script languages overlap; choose a language to avoid false classification.",
        )
    return _abstain(
        mixed, "Script is unsupported or mixed; choose a supported language explicitly."
    )


def _identified(
    code: LanguageCode,
    confidence: float,
    method: Literal["script_heuristic", "lexical_heuristic"],
    mixed: bool,
    note: str,
) -> LanguageAnalysis:
    return LanguageAnalysis(
        detected_language=code,
        requested_language=None,
        label=LANGUAGE_LABELS[code],
        confidence=confidence,
        method=method,
        needs_review=True,
        mixed_script=mixed,
        candidates=[code],
        note=note,
    )


def _abstain(mixed: bool, note: str) -> LanguageAnalysis:
    return LanguageAnalysis(
        detected_language=None,
        requested_language=None,
        label=None,
        confidence=0.0,
        method="ambiguous",
        needs_review=True,
        mixed_script=mixed,
        candidates=[],
        note=note,
    )
