"""Tests for language identification and the v1 analysis contract."""

from fastapi.testclient import TestClient

from behuman_api.language import identify_language
from behuman_api.main import app

client = TestClient(app)


def test_analysis_endpoint_returns_structure_and_uncertainty() -> None:
    response = client.post(
        "/v1/analyze",
        json={"text": "The project is ready. This is a useful test."},
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["api_version"] == "v1"
    assert payload["structure"]["sentence_count"] == 2
    assert payload["language"]["detected_language"] == "en"
    assert payload["language"]["needs_review"] is True


def test_explicit_language_override_is_authoritative() -> None:
    result = identify_language("This is text.", "prs-AF")
    assert result.detected_language == "prs-AF"
    assert result.method == "explicit_override"
    assert result.confidence == 1.0


def test_arabic_script_abstains_between_arabic_urdu_and_dari() -> None:
    result = identify_language("سلام دنیا یہ ایک متن است")
    assert result.detected_language is None
    assert result.candidates == ["ar", "ur", "prs-AF"]
    assert result.needs_review is True


def test_supported_non_latin_scripts() -> None:
    fixtures = [
        ("你好，这是一个测试文本。", "zh"),
        ("यह एक परीक्षण वाक्य है।", "hi"),
        ("এটি একটি পরীক্ষার বাক্য।", "bn"),
    ]
    for text, expected in fixtures:
        assert identify_language(text).detected_language == expected


def test_short_and_ambiguous_samples_abstain() -> None:
    assert identify_language("OK").detected_language is None
    assert identify_language("Hola mundo").detected_language is None


def test_mixed_script_is_reported() -> None:
    assert identify_language("Hello नमस्ते").mixed_script is True


def test_unsupported_japanese_does_not_get_mislabelled() -> None:
    result = identify_language("これは日本語の文章です。")
    assert result.detected_language is None
    assert result.needs_review is True


def test_invalid_language_code_is_rejected() -> None:
    response = client.post("/v1/analyze", json={"text": "hello", "language": "fa-IR"})
    assert response.status_code == 422


def test_empty_text_is_rejected() -> None:
    assert client.post("/v1/analyze", json={"text": ""}).status_code == 422


def test_unknown_request_fields_are_rejected() -> None:
    assert client.post("/v1/analyze", json={"text": "hello", "debug": True}).status_code == 422
