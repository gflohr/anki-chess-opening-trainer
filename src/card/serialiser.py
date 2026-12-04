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
	# Previous navigation node if any:
	p: NotRequired[int]
	# Next navigation node if any:
	x: NotRequired[int]


class CardSerialiser:
	def serialise(self, game: Game) -> list[GameNodeDump]:
		nodes = self._find_all_nodes(game)
		node_to_index: dict[GameNode, int] = {
			node: idx for idx, node in enumerate(nodes)
		}

		dumps: list[GameNodeDump] = []
		transposition_fens: dict[str, GameNode] = {}

		# Pass 1. Find transpositions.
		for i, node in enumerate(nodes):
			if len(node.variations):
				# If other nodes share the same FEN without transposition, they
				# should point the next target to this node.
				norm_fen = normalise_fen(node.board().fen())
				transposition_fens[norm_fen] = node

		# Pass 2: Set the missing properties.
		for i, node in enumerate(nodes):
			dump: GameNodeDump = {}
			dumps.append(dump)

			if i == 0:
				fen = game.board().fen()
				if normalise_fen(fen) != normalise_fen(chess.STARTING_FEN):
					dump['f'] = fen
			else:
				dump['m'] = node.move.uci()

			if len(node.starting_comment):
				dump['s'] = node.starting_comment
			if len(node.comment):
				dump['c'] = node.comment
			if len(node.nags):
				dump['n'] = list(node.nags)

			if (node.parent):
				dump['p'] = node_to_index[node.parent]

			if len(node.variations):
				dump['v'] = []
				for child in node.variations:
					idx = node_to_index[child]
					dump['v'].append(idx)

				dump['x'] = node_to_index[node.variations[0]]
			else:
				norm_fen = normalise_fen(node.board().fen())
				if norm_fen in transposition_fens:
					dump['x'] = node_to_index[transposition_fens[norm_fen]]
				else:
					# If this is one of multiple answers, then find the next
					# node with the same parent.
					next_sibling_idx: int | None = None
					if node.parent is not None:
						for j, candidate in enumerate(nodes[i + 1 :], start=i + 1):
							if candidate.parent is node.parent:
								next_sibling_idx = j
								break

					if next_sibling_idx is not None:
						dump['x'] = next_sibling_idx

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
