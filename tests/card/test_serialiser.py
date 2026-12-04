import chess
import pytest
from chess.pgn import Game

from src.card.serialiser import CardSerialiser, GameNodeDump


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
			assert node['s'] == "Should we play the Queen's Gambit?"

		def it_should_have_white_variation_2():
			node = game_dump[4]
			assert 'm' in node
			assert node['m'] == 'c1f4'
			assert 'v' not in node
			assert 'c' in node
			assert node['c'] == 'The London System'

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

		# Add a variation.
		node = game.add_variation(chess.Move.from_uci('g1f3'))
		node = node.add_variation(chess.Move.from_uci('b8c6'))
		node = node.add_variation(chess.Move.from_uci('e2e4'))
		node = node.add_variation(chess.Move.from_uci('e7e5'))

		serialiser = CardSerialiser()
		game_dump = serialiser.serialise(game)

		def it_should_have_11_nodes():
			assert len(game_dump) == 11

		def it_should_have_no_previous_node_for_the_root():
			root = game_dump[0]
			assert 'p' not in root
			assert 'x' in root
			assert root['x'] == 1

		def it_should_follow_the_main_line():
			assert 'p' in game_dump[1]
			assert game_dump[1]['p'] == 0
			assert 'x' in game_dump[1]
			assert game_dump[1]['x'] == 3

			assert 'p' in game_dump[3]
			assert game_dump[3]['p'] == 1
			assert 'x' in game_dump[3]
			assert game_dump[3]['x'] == 5
