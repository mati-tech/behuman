"""Health endpoint tests."""

from fastapi.testclient import TestClient

from behuman_api.main import app

client = TestClient(app)


def test_health_returns_service_status() -> None:
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "behuman-api"}


def test_cors_origins_defaults_to_empty(monkeypatch) -> None:  # type: ignore[no-untyped-def]
    from behuman_api.main import _cors_origins

    monkeypatch.delenv("BEHUMAN_CORS_ORIGINS", raising=False)
    assert _cors_origins() == []


def test_cors_origins_parses_comma_separated(monkeypatch) -> None:  # type: ignore[no-untyped-def]
    from behuman_api.main import _cors_origins

    monkeypatch.setenv(
        "BEHUMAN_CORS_ORIGINS",
        "https://behuman-web.onrender.com, http://localhost:3000 ,",
    )
    assert _cors_origins() == [
        "https://behuman-web.onrender.com",
        "http://localhost:3000",
    ]
