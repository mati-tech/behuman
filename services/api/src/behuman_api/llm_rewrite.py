"""Optional provider-neutral LLM rewrite path via an OpenAI-compatible endpoint.

This path is DISABLED unless ``REWRITE_API_KEY`` and ``REWRITE_MODEL`` are set.
It works with any OpenAI-compatible chat-completions provider (Groq, OpenRouter,
Cloudflare Workers AI, the Neon AI Gateway, Google's OpenAI-compat endpoint, …)
by pointing ``REWRITE_API_BASE`` at that provider.

Every generated candidate must pass conservative preservation gates (numbers,
links/emails, length ratio and script consistency) before it is accepted. Any
network error, bad response or failed gate returns ``None`` so the caller falls
back to the deterministic baseline. We never attempt to evade AI detectors.
"""

import os
import re

import httpx

from behuman_api.schemas import LANGUAGE_LABELS

# A run of digits possibly joined by separators: captures figures, dates, times.
_NUMBER = re.compile(r"\d+(?:[.,:/]\d+)*")
# URLs and email addresses that must survive verbatim.
_LINK = re.compile(r"https?://[^\s<>]+|\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b")

_STYLE_GUIDE: dict[str, str] = {
    "neutral": "a natural, balanced tone",
    "clear": "clearer, simpler wording",
    "concise": "more concise wording with no loss of information",
    "formal": "a more formal, professional tone",
    "friendly": "a warmer, friendlier tone",
}

_DEFAULT_BASE = "https://api.groq.com/openai/v1"
_DEFAULT_TIMEOUT = 25.0
_DEFAULT_MAX_CHARS = 8000
# Reject candidates whose length strays far from the source (hallucination/truncation).
_MIN_RATIO = 0.5
_MAX_RATIO = 2.0


def llm_enabled() -> bool:
    """True only when a key and model are configured for the LLM path."""
    return bool(os.getenv("REWRITE_API_KEY") and os.getenv("REWRITE_MODEL"))


def model_name() -> str:
    return os.getenv("REWRITE_MODEL", "unknown")


def _base_url() -> str:
    return (os.getenv("REWRITE_API_BASE") or _DEFAULT_BASE).rstrip("/")


def _timeout() -> float:
    try:
        return float(os.getenv("REWRITE_TIMEOUT", str(_DEFAULT_TIMEOUT)))
    except ValueError:
        return _DEFAULT_TIMEOUT


def _max_chars() -> int:
    try:
        return int(os.getenv("REWRITE_MAX_CHARS", str(_DEFAULT_MAX_CHARS)))
    except ValueError:
        return _DEFAULT_MAX_CHARS


def _numbers(text: str) -> set[str]:
    return set(_NUMBER.findall(text))


def _links(text: str) -> set[str]:
    return set(_LINK.findall(text))


def _nonascii_letter_ratio(text: str) -> float:
    letters = [c for c in text if c.isalpha()]
    if not letters:
        return 0.0
    return sum(ord(c) > 127 for c in letters) / len(letters)


def _clean(content: str) -> str:
    """Strip wrappers a model may add around the rewrite (fences, stray quotes)."""
    text = content.strip()
    if text.startswith("```"):
        text = re.sub(r"^```[a-zA-Z]*\n?", "", text)
        text = re.sub(r"\n?```$", "", text).strip()
    if len(text) >= 2 and text[0] in "\"'" and text[-1] == text[0]:
        text = text[1:-1].strip()
    return text


def check_preservation(original: str, candidate: str) -> tuple[bool, bool, bool, bool]:
    """Return (overall_ok, numbers_ok, links_ok, script_ok) for a candidate.

    A pure function so the gates can be unit-tested without any network call.
    """
    if not candidate.strip():
        return (False, False, False, False)

    numbers_ok = _numbers(original) == _numbers(candidate)
    links_ok = _links(original) == _links(candidate)

    ratio = len(candidate) / max(len(original), 1)
    length_ok = _MIN_RATIO <= ratio <= _MAX_RATIO

    # Gross language switches (e.g. Dari -> English) change the script mix sharply.
    script_ok = abs(_nonascii_letter_ratio(original) - _nonascii_letter_ratio(candidate)) <= 0.5

    overall = numbers_ok and links_ok and length_ok and script_ok
    return (overall, numbers_ok, links_ok, script_ok)


def _system_prompt(language_label: str, style: str) -> str:
    guide = _STYLE_GUIDE.get(style, _STYLE_GUIDE["neutral"])
    return (
        "You refine writing so it reads naturally while preserving the author's meaning. "
        f"Rewrite the user's text in {language_label} using {guide}. "
        "Strict rules: keep the exact same language; preserve every fact, number, date, name, "
        "quotation, URL and email address exactly; do not add, remove or invent information; "
        "do not add any commentary, preamble or explanation. "
        "Do not try to evade AI-detection tools. "
        "Return ONLY the rewritten text and nothing else."
    )


async def generate(
    text: str, language: str, style: str
) -> tuple[str, list[str], bool, bool] | None:
    """Produce a gated rewrite, or None to signal a safe fallback.

    Returns (candidate, warnings, numbers_preserved, links_preserved) on success.
    """
    if not llm_enabled():
        return None
    if len(text) > _max_chars():
        return None

    key = os.environ["REWRITE_API_KEY"]
    model = os.environ["REWRITE_MODEL"]
    label = LANGUAGE_LABELS.get(language, language)

    payload = {
        "model": model,
        "temperature": 0.3,
        "messages": [
            {"role": "system", "content": _system_prompt(label, style)},
            {"role": "user", "content": text},
        ],
    }

    try:
        async with httpx.AsyncClient(timeout=_timeout()) as client:
            resp = await client.post(
                f"{_base_url()}/chat/completions",
                headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
                json=payload,
            )
            resp.raise_for_status()
            data = resp.json()
        content = data["choices"][0]["message"]["content"]
    except (httpx.HTTPError, KeyError, IndexError, ValueError, TypeError):
        return None

    candidate = _clean(str(content))
    overall, numbers_ok, links_ok, _script_ok = check_preservation(text, candidate)
    if not overall:
        return None

    warnings = [
        "This rewrite was produced by a language model and automatically checked to preserve "
        "numbers, links and length. Review it before use. We do not attempt to evade AI detectors."
    ]
    return (candidate, warnings, numbers_ok, links_ok)
