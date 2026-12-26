"""BeHuman NLP API entry point."""

import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from behuman_api.analysis import analyze_text
from behuman_api.rewrite import rewrite_text_async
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


def _cors_origins() -> list[str]:
    """Read allowed browser origins from the environment (comma-separated).

    Defaults to no cross-origin access, so the service stays locked down until
    a deployment explicitly sets BEHUMAN_CORS_ORIGINS (e.g. the web app origin).
    """
    raw = os.getenv("BEHUMAN_CORS_ORIGINS", "")
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


_origins = _cors_origins()
if _origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=_origins,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type"],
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
    """Return a model-backed rewrite when configured (with preservation gates), else a
    conservative, deterministic candidate or a safe no-op."""
    return await rewrite_text_async(request)
