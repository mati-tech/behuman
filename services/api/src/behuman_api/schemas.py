"""Stable API contracts for text analysis and rewriting."""

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

LanguageCode = Literal["en", "zh", "hi", "es", "ar", "fr", "bn", "pt", "id", "ur", "prs-AF"]
RewriteStyle = Literal["neutral", "clear", "concise", "formal", "friendly"]

LANGUAGE_LABELS: dict[str, str] = {
    "en": "English",
    "zh": "Mandarin Chinese",
    "hi": "Hindi",
    "es": "Spanish",
    "ar": "Modern Standard Arabic",
    "fr": "French",
    "bn": "Bengali",
    "pt": "Portuguese",
    "id": "Indonesian",
    "ur": "Urdu",
    "prs-AF": "Afghan Dari",
}


class AnalysisRequest(BaseModel):
    """Input for deterministic, non-generative document analysis."""

    model_config = ConfigDict(extra="forbid")
    text: str = Field(min_length=1, max_length=20_000)
    language: LanguageCode | None = None
    locale: str | None = Field(default=None, max_length=35)


class LanguageAnalysis(BaseModel):
    """Language result with explicit uncertainty."""

    detected_language: LanguageCode | None
    requested_language: LanguageCode | None
    label: str | None
    confidence: float = Field(ge=0, le=1)
    method: Literal["explicit_override", "script_heuristic", "lexical_heuristic", "ambiguous"]
    needs_review: bool
    mixed_script: bool
    candidates: list[str] = Field(default_factory=list)
    note: str


class StructureAnalysis(BaseModel):
    """Basic document segmentation counts."""

    character_count: int
    word_count: int
    paragraph_count: int
    sentence_count: int
    paragraphs: list[str]
    sentences: list[str]


class AnalysisResponse(BaseModel):
    """Versioned response for the text analysis endpoint."""

    api_version: Literal["v1"] = "v1"
    language: LanguageAnalysis
    structure: StructureAnalysis
    warnings: list[str] = Field(default_factory=list)


class RewriteRequest(BaseModel):
    """Explicitly scoped input for deterministic rewriting."""

    model_config = ConfigDict(extra="forbid")
    text: str = Field(min_length=1, max_length=20_000)
    language: LanguageCode
    style: RewriteStyle = "neutral"


class RewriteTraceEvent(BaseModel):
    """A transparent record of one applied deterministic rule."""

    rule_id: str
    description: str
    replacements: int


class PreservationReport(BaseModel):
    """Checks that the baseline can perform deterministically."""

    protected_spans_preserved: bool
    language_scope_respected: bool
    no_external_generation: Literal[True] = True


class RewriteResponse(BaseModel):
    """Versioned rewrite result, including safe fallback metadata."""

    api_version: Literal["v1"] = "v1"
    language: LanguageCode
    style: RewriteStyle
    original_text: str
    rewritten_text: str
    changed: bool
    status: Literal["rewritten", "unchanged", "unsupported_language"]
    trace: list[RewriteTraceEvent] = Field(default_factory=list)
    preservation: PreservationReport
    warnings: list[str] = Field(default_factory=list)
