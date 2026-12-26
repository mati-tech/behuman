"""FastAPI application entry point for BeHuman."""

from fastapi import FastAPI

app = FastAPI(
    title="BeHuman API",
    description="Multilingual writing-quality and faithful rewriting API.",
    version="0.1.0",
)


@app.get("/health", tags=["operations"])
async def health() -> dict[str, str]:
    """Return a lightweight process health response."""
    return {"status": "ok", "service": "behuman-api"}
