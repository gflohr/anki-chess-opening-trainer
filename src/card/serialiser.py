from collections import deque
from typing import NotRequired, TypedDict

import chess
from chess.pgn import Game, GameNode

from utils import normalise_fen


class GameNodeDump(TypedDict):
	# The initial position as a normalised FEN. Only for the root node with
	# a custom start position.
	f: NotRequired[str]
	# The move leading here (UCI). Only for non-root nodes
	m: NotRequired[str]
	# Indices of child variations from this position.
	v: NotRequired[list[int]]
	# Optional starting comment. Not for the root node.
	s: NotRequired[str]
	# Optional comment.
	c: NotRequired[str]
	# NAGs.
	n: NotRequired[list[int]]


class CardSerialiser:
	def serialise(self, game: Game) -> list[GameNodeDump]:
		nodes = self._find_all_nodes(game)
		node_to_index: dict[GameNode, int] = {
			node: idx for idx, node in enumerate(nodes)
		}

		dumps: list[GameNodeDump] = []

		for i, node in enumerate(nodes):
			dump: GameNodeDump = {}
			dumps.append(dump)

			if i == 0:
				fen = game.board().fen()
				if normalise_fen(fen) != normalise_fen(chess.STARTING_FEN):
					dump['f'] = fen
			else:
				dump['m'] = node.move.uci()

			if len(node.variations):
				dump['v'] = []
				for child in node.variations:
					idx = node_to_index[child]
					dump['v'].append(idx)

			if len(node.starting_comment):
				dump['s'] = node.starting_comment
			if len(node.comment):
				dump['c'] = node.comment
			if len(node.nags):
				dump['n'] = list(node.nags)


		return dumps

	def _find_all_nodes(self, game: Game) -> list[GameNode]:
		queue: deque[GameNode] = deque([game])
		nodes: list[GameNode] = []

		while queue:
			node = queue.popleft()
			nodes.append(node)

			if node.variations:
				queue.extend(node.variations)

		return nodes

	def _serialise_game_node(self, node: GameNode) -> list[GameNodeDump] | None:
		if not node.variations:
			return None

		variations: list[GameNodeDump] = []
		for variation in node.variations:
			if variation.move is None:
				continue

			node_dump: GameNodeDump = {
				'm': variation.move.uci(),
			}

			if len(variation.starting_comment):
				node_dump['s'] = variation.starting_comment
			if len(variation.comment):
				node_dump['c'] = variation.comment
			if len(variation.nags):
				node_dump['n'] = list(variation.nags)

			if len(variation.starting_comment):
				pass

			child_variations = self._serialise_game_node(variation)
			if child_variations:
				node_dump['v'] = child_variations

			variations.append(node_dump)

		return variations if variations else None
