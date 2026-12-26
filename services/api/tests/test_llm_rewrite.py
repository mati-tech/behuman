"""Tests for the optional, provider-neutral LLM rewrite path and its gates.

The network is never touched: ``generate`` is monkeypatched for the integration
tests, and the preservation gates are pure functions tested directly.
"""

import pytest

from behuman_api import llm_rewrite
from behuman_api.rewrite import rewrite_text, rewrite_text_async
from behuman_api.schemas import RewriteRequest


def test_disabled_without_env(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("REWRITE_API_KEY", raising=False)
    monkeypatch.delenv("REWRITE_MODEL", raising=False)
    assert llm_rewrite.llm_enabled() is False


def test_enabled_with_env(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("REWRITE_API_KEY", "test-key")
    monkeypatch.setenv("REWRITE_MODEL", "some-model")
    assert llm_rewrite.llm_enabled() is True


def test_gate_accepts_faithful_rewrite() -> None:
    original = "We have 3 servers in 2 regions. See https://example.com for status."
    candidate = "We run 3 servers across 2 regions. See https://example.com for status."
    overall, numbers_ok, links_ok, script_ok = llm_rewrite.check_preservation(original, candidate)
    assert overall is True
    assert numbers_ok and links_ok and script_ok


def test_gate_rejects_changed_number() -> None:
    original = "The budget is 500 dollars."
    candidate = "The budget is 600 dollars."
    overall, numbers_ok, _links_ok, _script_ok = llm_rewrite.check_preservation(original, candidate)
    assert overall is False
    assert numbers_ok is False


def test_gate_rejects_dropped_link() -> None:
    original = "Read more at https://example.com/docs today."
    candidate = "Read more in the docs today."
    overall, _numbers_ok, links_ok, _script_ok = llm_rewrite.check_preservation(original, candidate)
    assert overall is False
    assert links_ok is False


def test_gate_rejects_empty_and_runaway_length() -> None:
    assert llm_rewrite.check_preservation("hello there", "")[0] is False
    assert llm_rewrite.check_preservation("short", "x" * 500)[0] is False


def test_clean_strips_code_fence_and_quotes() -> None:
    assert llm_rewrite._clean("```\nHello world\n```") == "Hello world"
    assert llm_rewrite._clean('"Hello world"') == "Hello world"


@pytest.mark.anyio
async def test_async_falls_back_to_deterministic_when_disabled(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.delenv("REWRITE_API_KEY", raising=False)
    monkeypatch.delenv("REWRITE_MODEL", raising=False)
    request = RewriteRequest(
        text="We changed the process in order to reduce errors.", language="en", style="clear"
    )
    via_async = await rewrite_text_async(request)
    direct = rewrite_text(request)
    assert via_async.rewritten_text == direct.rewritten_text
    assert via_async.method == "deterministic"


@pytest.mark.anyio
async def test_async_uses_llm_when_gate_passes(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("REWRITE_API_KEY", "test-key")
    monkeypatch.setenv("REWRITE_MODEL", "test-model")

    async def fake_generate(text: str, language: str, style: str):
        return ("We updated the process to cut errors.", ["note"], True, True)

    monkeypatch.setattr(llm_rewrite, "generate", fake_generate)
    request = RewriteRequest(
        text="We changed the process in order to reduce errors.", language="en", style="clear"
    )
    result = await rewrite_text_async(request)
    assert result.method == "llm"
    assert result.rewritten_text == "We updated the process to cut errors."
    assert result.preservation.no_external_generation is False
    assert result.changed is True


@pytest.mark.anyio
async def test_async_falls_back_when_llm_returns_none(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("REWRITE_API_KEY", "test-key")
    monkeypatch.setenv("REWRITE_MODEL", "test-model")

    async def fake_generate(text: str, language: str, style: str):
        return None

    monkeypatch.setattr(llm_rewrite, "generate", fake_generate)
    request = RewriteRequest(text="Nothing to change here.", language="en", style="neutral")
    result = await rewrite_text_async(request)
    assert result.method == "deterministic"
