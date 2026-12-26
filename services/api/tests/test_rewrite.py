"""Tests for the conservative deterministic rewrite endpoint."""

from fastapi.testclient import TestClient

from behuman_api.main import app
from behuman_api.rewrite import rewrite_text
from behuman_api.schemas import RewriteRequest

client = TestClient(app)


def test_clear_style_applies_deterministic_rule() -> None:
    request = RewriteRequest(
        text="We changed the process in order to reduce errors.",
        language="en",
        style="clear",
    )
    first = rewrite_text(request)
    second = rewrite_text(request)
    assert first == second
    assert first.rewritten_text == "We changed the process to reduce errors."
    assert first.changed is True
    assert first.trace[0].rule_id == "en.clear.v1"


def test_urls_numbers_dates_quotes_and_code_are_preserved() -> None:
    source = (
        "Please be advised that version 2.4 was released on 2026-12-26. "
        "See https://example.com/v2.4, email dev@example.com, code `x = 2`, "
        'and quote "in order to".'
    )
    result = rewrite_text(RewriteRequest(text=source, language="en", style="friendly"))
    assert result.rewritten_text == (
        "version 2.4 was released on 2026-12-26. "
        "See https://example.com/v2.4, email dev@example.com, code `x = 2`, "
        'and quote "in order to".'
    )
    assert result.preservation.protected_spans_preserved is True


def test_non_english_languages_safely_return_original() -> None:
    for language, text in [
        ("prs-AF", "این یک متن دری است."),
        ("ar", "هذا نص عربي."),
        ("zh", "这是一个测试。"),
    ]:
        result = rewrite_text(RewriteRequest(text=text, language=language, style="clear"))
        assert result.rewritten_text == text
        assert result.status == "unsupported_language"
        assert result.changed is False


def test_neutral_style_is_explicit_noop() -> None:
    source = "The original sentence remains as written."
    result = rewrite_text(RewriteRequest(text=source, language="en", style="neutral"))
    assert result.rewritten_text == source
    assert result.status == "unchanged"


def test_rewrite_endpoint_validates_language_and_style() -> None:
    response = client.post(
        "/v1/rewrite",
        json={"text": "in order to continue", "language": "en", "style": "clear"},
    )
    assert response.status_code == 200
    assert response.json()["rewritten_text"] == "to continue"
    assert (
        client.post(
            "/v1/rewrite",
            json={"text": "hello", "language": "fa-IR", "style": "clear"},
        ).status_code
        == 422
    )


def test_unknown_fields_are_rejected() -> None:
    response = client.post(
        "/v1/rewrite",
        json={"text": "hello", "language": "en", "style": "clear", "detector_score": 99},
    )
    assert response.status_code == 422
