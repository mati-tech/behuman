"""BeHuman NLP API entry point."""

from fastapi import FastAPI

from behuman_api.analysis import analyze_text
from behuman_api.rewrite import rewrite_text
from behuman_api.schemas import (
    AnalysisRequest,
    AnalysisResponse,
    RewriteRequest,
    RewriteResponse,
)

app = FastAPI(
    title="BeHuman API",
    description="Multilingual writing-quality and faithful rewriting API.",
    version="0.3.0",
)


@app.get("/health", tags=["operations"])
async def health() -> dict[str, str]:
    """Return a lightweight process health response."""
    return {"status": "ok", "service": "behuman-api"}


@app.post("/v1/analyze", response_model=AnalysisResponse, tags=["analysis"])
async def analyze(request: AnalysisRequest) -> AnalysisResponse:
    """Analyze language and document structure without modifying source text."""
    return analyze_text(request)


@app.post("/v1/rewrite", response_model=RewriteResponse, tags=["rewrite"])
async def rewrite(request: RewriteRequest) -> RewriteResponse:
    """Return a conservative, deterministic rewrite candidate or a safe no-op."""
    return rewrite_text(request)
