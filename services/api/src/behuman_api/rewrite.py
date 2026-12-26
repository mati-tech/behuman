"""Provider-neutral, deterministic rewrite baseline with conservative no-op fallbacks.

When an OpenAI-compatible model is configured (see ``llm_rewrite``), an optional
model-backed path runs first and must pass preservation gates; otherwise, and on
any failure, the deterministic baseline below is used.
"""

import re

from behuman_api import llm_rewrite
from behuman_api.schemas import (
    PreservationReport,
    RewriteRequest,
    RewriteResponse,
    RewriteTraceEvent,
)

# Protect high-risk spans before applying any lexical rules. The original matched
# strings are restored verbatim; transformations never run inside these spans.
_PROTECTED = re.compile(
    r"https?://[^\s<>]+"
    r"|\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b"
    r"|\x60[^\x60\n]*\x60"
    r'|"[^"\n]*"|“[^”\n]*”|‘[^’\n]*’'
    r"|\b\d+(?:[.,:/-]\d+)*(?:%|\b)"
)

_RULES: dict[str, tuple[str, str, str]] = {
    "clear": (
        r"\bin order to\b",
        "to",
        "Replace a verbose purpose phrase with its shorter equivalent.",
    ),
    "concise": (
        r"\bat this point in time\b",
        "now",
        "Replace a verbose time phrase with its shorter equivalent.",
    ),
    "friendly": (
        r"\bplease be advised that\s+",
        "",
        "Remove a formulaic notice phrase without changing the following statement.",
    ),
}


def _match_case(source: str, replacement: str) -> str:
    """Retain initial capitalization when replacing a sentence-initial phrase."""
    if source[:1].isupper() and replacement:
        return replacement[0].upper() + replacement[1:]
    return replacement


def _rewrite_unprotected(text: str, style: str) -> tuple[str, int]:
    rule = _RULES.get(style)
    if rule is None:
        return text, 0
    pattern, replacement, _ = rule

    def _replace(match: re.Match[str]) -> str:
        return _match_case(match.group(0), replacement)

    rewritten, count = re.subn(
        pattern,
        _replace,
        text,
        flags=re.IGNORECASE,
    )
    return rewritten, count


def _split_protected(text: str) -> list[tuple[str, bool]]:
    """Return alternating plain/protected spans, preserving exact source text."""
    parts: list[tuple[str, bool]] = []
    cursor = 0
    for match in _PROTECTED.finditer(text):
        if match.start() > cursor:
            parts.append((text[cursor : match.start()], False))
        parts.append((match.group(0), True))
        cursor = match.end()
    if cursor < len(text):
        parts.append((text[cursor:], False))
    return parts or [(text, False)]


def _protected_values(text: str) -> list[str]:
    return [match.group(0) for match in _PROTECTED.finditer(text)]


async def rewrite_text_async(request: RewriteRequest) -> RewriteResponse:
    """Try the model-backed path (if configured) with preservation gates, then fall
    back to the deterministic baseline on any failure or when it is disabled."""
    if llm_rewrite.llm_enabled():
        result = await llm_rewrite.generate(request.text, request.language, request.style)
        if result is not None:
            candidate, warnings, numbers_ok, links_ok = result
            changed = candidate != request.text
            trace = (
                [
                    RewriteTraceEvent(
                        rule_id=f"llm.{llm_rewrite.model_name()}",
                        description=(
                            "Model-generated rewrite; checked to preserve numbers, links, length."
                        ),
                        replacements=0,
                    )
                ]
                if changed
                else []
            )
            return RewriteResponse(
                language=request.language,
                style=request.style,
                original_text=request.text,
                rewritten_text=candidate,
                changed=changed,
                status="rewritten" if changed else "unchanged",
                method="llm",
                trace=trace,
                preservation=PreservationReport(
                    protected_spans_preserved=links_ok,
                    language_scope_respected=True,
                    no_external_generation=False,
                    numbers_preserved=numbers_ok,
                    links_preserved=links_ok,
                ),
                warnings=warnings,
            )
    return rewrite_text(request)


def rewrite_text(request: RewriteRequest) -> RewriteResponse:
    """Apply at most one narrowly-scoped English rule; otherwise return a safe no-op."""
    if request.language != "en":
        return RewriteResponse(
            language=request.language,
            style=request.style,
            original_text=request.text,
            rewritten_text=request.text,
            changed=False,
            status="unsupported_language",
            preservation=PreservationReport(
                protected_spans_preserved=True,
                language_scope_respected=True,
            ),
            warnings=[
                "The deterministic baseline currently has no validated rules for this language. "
                "The original text was returned unchanged."
            ],
        )

    rule = _RULES.get(request.style)
    if rule is None:
        return RewriteResponse(
            language=request.language,
            style=request.style,
            original_text=request.text,
            rewritten_text=request.text,
            changed=False,
            status="unchanged",
            preservation=PreservationReport(
                protected_spans_preserved=True,
                language_scope_respected=True,
            ),
            warnings=[
                "No deterministic rule is configured for this style; source returned unchanged."
            ],
        )

    pieces = _split_protected(request.text)
    output: list[str] = []
    replacements = 0
    for value, protected in pieces:
        if protected:
            output.append(value)
        else:
            transformed, count = _rewrite_unprotected(value, request.style)
            output.append(transformed)
            replacements += count

    candidate = "".join(output)
    protected_ok = _protected_values(request.text) == _protected_values(candidate)
    if not protected_ok:
        candidate = request.text
        replacements = 0

    changed = candidate != request.text
    trace = (
        [
            RewriteTraceEvent(
                rule_id=f"en.{request.style}.v1",
                description=rule[2],
                replacements=replacements,
            )
        ]
        if changed
        else []
    )
    warnings = (
        [] if changed else ["No safe rule matched; the original text was returned unchanged."]
    )
    return RewriteResponse(
        language=request.language,
        style=request.style,
        original_text=request.text,
        rewritten_text=candidate,
        changed=changed,
        status="rewritten" if changed else "unchanged",
        trace=trace,
        preservation=PreservationReport(
            protected_spans_preserved=protected_ok,
            language_scope_respected=True,
        ),
        warnings=warnings,
    )
