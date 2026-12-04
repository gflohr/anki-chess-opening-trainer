from types import SimpleNamespace
import chess
import pytest

from src.pgn_import.importer import Collector


def _make_collection(
	*,
	model: object | None = {'id': 1, 'name': 'Basic'},
	deck: object | None = {'id': 10, 'name': 'Repertoire'},
	tag_splitter: object | None = None,
) -> SimpleNamespace:
	return SimpleNamespace(
		models=SimpleNamespace(get=lambda _nid: model),
		decks=SimpleNamespace(get=lambda did=None: deck),
		tags=SimpleNamespace(split=tag_splitter) if tag_splitter else SimpleNamespace(),
	)


def describe_collector_init():
	def it_stores_resolved_model_and_deck():
		col = _make_collection()
		collector = Collector(
			collection=col,
			notetype_id=1,
			deck_id=10,
			web_path='/_addons/test/web',
		)
		assert collector.model == {'id': 1, 'name': 'Basic'}
		assert collector.deck == {'id': 10, 'name': 'Repertoire'}
		assert collector.web_path == '/_addons/test/web'

	def it_raises_when_note_type_is_missing():
		col = _make_collection(model=None)
		with pytest.raises(KeyError):
			Collector(
				collection=col,
				notetype_id=999,
				deck_id=10,
				web_path='/_addons/test/web',
			)

	def it_raises_when_deck_is_missing():
		col = _make_collection(deck=None)
		with pytest.raises(KeyError):
			Collector(
				collection=col,
				notetype_id=1,
				deck_id=999,
				web_path='/_addons/test/web',
			)
