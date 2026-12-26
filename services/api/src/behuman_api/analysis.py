"""Text structure analysis and response assembly."""

import re

from behuman_api.language import identify_language
from behuman_api.schemas import AnalysisRequest, AnalysisResponse, StructureAnalysis

_SENTENCE_BOUNDARY = re.compile(r"(?<=[.!?。！？؟۔])\s+")


def analyze_text(request: AnalysisRequest) -> AnalysisResponse:
    """Return conservative language metadata and simple structure counts."""
    paragraphs = [
        part.strip()
        for part in re.split(r"\n\s*\n", request.text)
        if part.strip()
    ]
    sentences = [
        sentence.strip()
        for paragraph in paragraphs
        for sentence in _SENTENCE_BOUNDARY.split(paragraph)
        if sentence.strip()
    ]
    language = identify_language(request.text, request.language)
    warnings: list[str] = []
    if language.needs_review:
        warnings.append(
            "Language identification is uncertain; confirm the language before rewriting."
        )
    if request.locale and request.language is None:
        warnings.append(
            "Locale was supplied without a language selection and was not used for identification."
        )
    return AnalysisResponse(
        language=language,
        structure=StructureAnalysis(
            character_count=len(request.text),
            word_count=len(request.text.split()),
            paragraph_count=len(paragraphs),
            sentence_count=len(sentences),
            paragraphs=paragraphs,
            sentences=sentences,
        ),
        warnings=warnings,
    )
