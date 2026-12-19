from pathlib import Path
from types import SimpleNamespace
from typing import Any

import chess
import pytest

from pgn_import import importer as importer_module
from pgn_import.importer import Importer


def _make_collection(
	*,
	model: dict[str, Any] | None = {'id': 1, 'name': 'Repertoire'},
	deck: dict[str, Any] | None = {'id': 10, 'name': 'White'},
	tag_splitter: Any = None,
) -> Any:
	return SimpleNamespace(
		models=SimpleNamespace(get=lambda _nid: model),
		decks=SimpleNamespace(get=lambda did=None: deck),
		tags=SimpleNamespace(split=tag_splitter) if tag_splitter else SimpleNamespace(),
	)


def describe_importer_init():
	def it_loads_model_and_deck():
		col = _make_collection()
		imp = Importer(
			collection=col,
			notetype_id=1,
			deck_id=10,
			web_path='/_addons/addon/web',
		)
		assert imp.model == {'id': 1, 'name': 'Repertoire'}
		assert imp.deck == {'id': 10, 'name': 'White'}
		assert imp.web_path == '/_addons/addon/web'

	def it_raises_when_model_is_missing():
		col = _make_collection(model=None)
		with pytest.raises(KeyError):
			Importer(
				collection=col,
				notetype_id=999,
				deck_id=10,
				web_path='/_addons/addon/web',
			)

	def it_raises_when_deck_is_missing():
		col = _make_collection(deck=None)
		with pytest.raises(KeyError):
			Importer(
				collection=col,
				notetype_id=1,
				deck_id=999,
				web_path='/_addons/addon/web',
			)


def describe_importer_run():
	def it_reads_pgn_files_with_collector_and_visitor(
		tmp_path: Path,
		monkeypatch: pytest.MonkeyPatch,
	):
		pgn_file = tmp_path / 'sample.pgn'
		pgn_file.write_text(
			'[Event "Test"]\n\n1. e4 e5 2. Nf3 Nc6 *\n',
			encoding='utf-8',
		)

		created: dict[str, Any] = {}

		class FakeCollector:
			def __init__(self, colour: chess.Color) -> None:
				self.colour = colour
				created['collector'] = self

		class FakeVisitor(chess.pgn.BaseVisitor):
			def __init__(
				self,
				collector: FakeCollector,
				drop_white: bool | None,
				drop_black: bool | None,
			) -> None:
				self.collector = collector
				self.drop_white = drop_white
				self.drop_black = drop_black
				self.games_seen = 0
				created['visitor'] = self

			def begin_game(self) -> None:
				self.games_seen += 1

			def result(self) -> int:
				return self.games_seen

		monkeypatch.setattr(importer_module, 'Collector', FakeCollector)
		monkeypatch.setattr(importer_module, 'Visitor', FakeVisitor)

		imp = Importer(
			collection=_make_collection(),
			notetype_id=1,
			deck_id=10,
			web_path='/_addons/addon/web',
		)
		imp.run(
			filenames=[str(pgn_file)],
			colour=chess.WHITE,
			tag='opening::main',
			drop_white_variations=True,
			drop_black_variations=False,
		)

		assert created['collector'].colour == chess.WHITE
		assert created['visitor'].collector is created['collector']
		assert created['visitor'].drop_white is True
		assert created['visitor'].drop_black is False
		assert created['visitor'].games_seen == 1
