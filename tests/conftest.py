import builtins

import pytest


@pytest.fixture(autouse=True)
def _mock_gettext(monkeypatch: pytest.MonkeyPatch) -> None:
	monkeypatch.setattr(builtins, '_', lambda msg: msg, raising=False)
