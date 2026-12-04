from typing import Any, Optional

from anki.collection import Collection
from anki.decks import DeckId
from aqt.addcards import NotetypeId
import chess


class Collector:
	"""Import multiple PGN files into a deck."""

	def __init__(
		self,
		collection: Collection,
		notetype_id: NotetypeId,
		deck_id: DeckId,
		web_path: str,
	) -> None:
		self.collection = collection
		self.web_path = web_path

		model_data = self.collection.models.get(notetype_id)
		if model_data is None:
			raise KeyError(_('Selected note type does not exist!'))
		self.model = model_data

		deck_data: Optional[dict[str, Any]] = self.collection.decks.get(did=deck_id)
		if deck_data is None:
			raise KeyError(_('Selected deck does not exist!'))
		self.deck = deck_data

	def run(
		self,
		filenames: list[str],
		colour: chess.Color,
		tag: Optional[str] = None,
		drop_white_variations: Optional[bool] = False,
		drop_black_variations: Optional[bool] = False,
		) -> tuple[int, int, int]:
		"""Run the import and return the number of inserted, updated, and deleted cards."""

		tags: list[str] = []
		if tag:
			if hasattr(self.collection, 'tags') and hasattr(
				self.collection.tags, 'split'
			):
				tags = self.collection.tags.split(tag)
			else:
				tags = [t for t in tag.strip().split() if t]
