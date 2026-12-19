import chess
from chess.pgn import Game

from src.card.serialiser import CardSerialiser


def describe_game_serialising():
	def describe_standard_game():
		game = Game()
		node = game.add_variation(chess.Move.from_uci('d2d4'))
		node = node.add_variation(chess.Move.from_uci('d7d5'))
		gambit_node = node.add_variation(chess.Move.from_uci('c2c4'))
		london_node = node.add_variation(chess.Move.from_uci('c1f4'))
		gambit_node.starting_comment = "Should we play the Queen's Gambit?"
		london_node.comment = 'The London System'
		gambit_node.nags.add(1)
		gambit_node.nags.add(10)
		serialiser = CardSerialiser()

		game_dump = serialiser.serialise(game)

		def it_should_have_five_items():
			assert len(game_dump) == 5

		def it_should_have_a_root():
			root = game_dump[0]
			assert 'm' not in root
			assert 'f' not in root
			assert 'v' in root
			assert len(root['v']) == 1
			assert root['v'][0] == 1

		def it_should_have_white_move_1():
			node = game_dump[1]
			assert 'm' in node
			assert node['m'] == 'd2d4'
			assert 'v' in node
			assert len(node['v']) == 1
			assert node['v'][0] == 2

		def it_should_have_black_move_1():
			node = game_dump[2]
			assert 'm' in node
			assert node['m'] == 'd7d5'
			assert 'v' in node
			assert len(node['v']) == 2
			assert node['v'][0] == 3
			assert node['v'][1] == 4

		def it_should_have_white_variation_1():
			node = game_dump[3]
			assert 'm' in node
			assert node['m'] == 'c2c4'
			assert 'v' not in node
			assert 's' in node
			assert node['s'] == ["Should we play the Queen's Gambit?"]

		def it_should_have_white_variation_2():
			node = game_dump[4]
			assert 'm' in node
			assert node['m'] == 'c1f4'
			assert 'v' not in node
			assert 'c' in node
			assert node['c'] == ['The London System']

	def describe_custom_game():
		fen = 'rnbqkbnr/ppp1pppp/8/3p4/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq - 0 1'

		game = Game({'SetUp': '1', 'FEN': fen})
		serialiser = CardSerialiser()
		game_dump = serialiser.serialise(game)

		def it_should_have_one_node():
			assert len(game_dump) == 1

		def it_should_have_a_start_position():
			root = game_dump[0]
			assert 'f' in root
			assert root['f'] == fen


def describe_navigation():
	game = Game()

	node = game.add_variation(chess.Move.from_uci('e2e4'))
	node = node.add_variation(chess.Move.from_uci('e7e5'))
	node = node.add_variation(chess.Move.from_uci('g1f3'))
	node = node.add_variation(chess.Move.from_uci('b8c6'))
	node.add_variation(chess.Move.from_uci('f1c4'))
	node.add_variation(chess.Move.from_uci('f1b5'))

	# Add a variation that transposes into the position after 2... Nc6.
	node = game.add_variation(chess.Move.from_uci('g1f3'))
	node = node.add_variation(chess.Move.from_uci('b8c6'))
	node = node.add_variation(chess.Move.from_uci('e2e4'))
	node = node.add_variation(chess.Move.from_uci('e7e5'))

	serialiser = CardSerialiser()
	game_dump = serialiser.serialise(game)

	# BFS index map for this game:
	# 0: root
	# 1: 1. e4       (parent 0)
	# 2: 1. Nf3      (parent 0)
	# 3: 1... e5     (parent 1)
	# 4: 1... Nc6    (parent 2)
	# 5: 2. Nf3      (parent 3)
	# 6: 2. e4       (parent 4)
	# 7: 2... Nc6    (parent 5 -> position after 1. e4 e5 2. Nf3 Nc6)
	# 8: 2... e5     (parent 6 -> transposes to node 7)
	# 9: 3. Bc4      (parent 7)
	# 10: 3. Bb5     (parent 7)

	def it_should_have_11_nodes():
		assert len(game_dump) == 11

	def it_should_have_no_previous_node_for_the_root():
		root = game_dump[0]
		assert 'p' not in root
		assert 'x' in root
		assert root['x'] == 1

	def it_should_follow_the_main_line():
		assert game_dump[1]['p'] == 0
		assert game_dump[1]['x'] == 3

		assert game_dump[3]['p'] == 1
		assert game_dump[3]['x'] == 5

		assert game_dump[5]['p'] == 3
		assert game_dump[5]['x'] == 7

		assert game_dump[7]['p'] == 5
		assert game_dump[7]['x'] == 9

	def it_should_link_siblings_and_stop_at_the_last_leaf():
		assert game_dump[9]['p'] == 7
		assert game_dump[9]['x'] == 10

		assert game_dump[10]['p'] == 7
		assert 'x' not in game_dump[10]

	def it_should_follow_the_secondary_variation_and_jump_on_transposition():
		assert game_dump[2]['p'] == 0
		assert game_dump[2]['x'] == 4

		assert game_dump[4]['p'] == 2
		assert game_dump[4]['x'] == 6

		assert game_dump[6]['p'] == 4
		assert game_dump[6]['x'] == 8

		# 2... e5 (index 8) is a leaf whose FEN matches 2... Nc6 (index 7).
		assert game_dump[8]['p'] == 6
		assert game_dump[8]['x'] == 7


def describe_arrows_and_circles():
	game = Game()

	game.comment = "King's pawn game {[%csl Ge4,Gf3][%cal Be2e4,Be2d3]}"
	game.add_variation(chess.Move.from_uci('e2e4'))

	serialiser = CardSerialiser()
	game_dump = serialiser.serialise(game)

	def it_should_have_2_nodes():
		assert len(game_dump) == 2
