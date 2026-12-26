"""Shared test fixtures. Enables anyio-based async tests on the asyncio backend."""

import pytest


@pytest.fixture
def anyio_backend() -> str:
    return "asyncio"
