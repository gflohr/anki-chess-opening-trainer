import re
from collections import deque
from typing import NotRequired, TypedDict

import chess
from chess.pgn import Game, GameNode
from chess.svg import Arrow

from utils import normalise_fen

ARROWS_REGEX = re.compile(
	r"""
	(?P<prefix>[ \t\n\v\f\r]*?)
	\[%(?P<type>c[as]l)\s(?P<arrows>
		[RGYB]?[a-h][1-8](?:[a-h][1-8])?
		(?:[ \t\n\v\f\r]*,[ \t\n\v\f\r]*[RGYB]?[a-h][1-8](?:[a-h][1-8])?)*
	)\]
	(?P<postfix>[ \t\n\v\f\r]*?)
	""",
	re.VERBOSE,
)

WS_REGEX = re.compile('[ \t\n\v\\f]')


class Card(TypedDict):
	# The initial position as a normalised FEN. Only for the root node with
	# a custom start position.
	f: NotRequired[str]

	# The move leading here (UCI). Only for non-root nodes
	m: NotRequired[str]

	# Indices of child variations from this position.
	v: NotRequired[list[int]]

	# Optional starting comment, only for the root node.
	s: NotRequired[list[str]]

	# Optional comment.
	c: NotRequired[list[str]]

	# NAGs.
	n: NotRequired[list[int]]

	# Previous navigation node if any:
	p: NotRequired[int]

	# Next navigation node if any:
	x: NotRequired[int]

	# Arrows (and circles), if any:
	A: NotRequired[str]


class CardSerialiser:
	def serialise(self, game: Game) -> list[Card]:
		nodes = self._find_all_nodes(game)
		node_to_index: dict[GameNode, int] = {
			node: idx for idx, node in enumerate(nodes)
		}

		dumps: list[Card] = []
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
			dump: Card = {}
			dumps.append(dump)

			arrows: set[str] = set()

			if i == 0:
				fen = game.board().fen()
				if normalise_fen(fen) != normalise_fen(chess.STARTING_FEN):
					dump['f'] = fen
			else:
				dump['m'] = node.move.uci()

			if len(node.starting_comment):
				comment = self._process_arrows(node.starting_comment, arrows)
				if not re.match('^[ \t\n\v\\f]*$', comment):
					dump.setdefault('s', []).insert(0, comment)

				if arrows:
					dump.setdefault('A', []).extend(arrows)
					if i == 0:
						dumps[i - 1].s.append(comment)
					else:
						dump['c'].insert(0, comment)

			if len(node.comment):
				comment = self._process_arrows(node.comment, arrows)
				if not re.match('^[ \t\n\v\\f]*$', comment):
					dump.setdefault('c', []).insert(0, comment)
				if arrows:
					dump.setdefault('A', []).extend(arrows)

			if len(node.nags):
				dump['n'] = list(node.nags)

			if node.parent:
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

			if len(arrows):
				dump['A'] = list(arrows)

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

	def _process_arrows(self, comment: str, arrows: set[str]) -> str:
		def purge_arrows(match):
			arrow_type = match.group('type')
			specs = match.group('arrows')
			specs = re.sub(WS_REGEX, '', specs)

			if 'cal' == arrow_type:
				for spec in specs.split(','):
					try:
						code = re.sub(WS_REGEX, '', spec)
						arrow = Arrow.from_pgn(code)
						encoded = arrow.pgn()
						if encoded not in arrows:
							arrows.add(encoded)
					except ValueError:
						# Ignore!
						pass
			else:
				for spec in specs.split(','):
					try:
						# %csl takes just a square.  Ignore the rest of the string
						# if two squares had been given.
						code = re.sub(WS_REGEX, '', spec)[:3]
						arrow = Arrow.from_pgn(code)
						encoded = arrow.pgn()
						if encoded not in arrows:
							arrows.add(encoded)
					except ValueError:
						# Ignore!
						pass

		return re.sub(ARROWS_REGEX, purge_arrows, comment)
