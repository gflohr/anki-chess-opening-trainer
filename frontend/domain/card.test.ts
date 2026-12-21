import { describe, expect, it } from 'vitest';
import { type RawCard, translateRawCard } from './card.js';
import { FULL_STARTING_POSITION } from './types.js';

describe('translateRawCard', () => {
	it('successfully parses a valid complete configuration', () => {
		const img1 =
			'chess-opening-trainer-1794055131320-4fd07c327d64fc91305992f0a7f43cdc85844cba';
		const img2 =
			'chess-opening-trainer-1794055131320-b2e30adf8b29c8e7089f0fb088774752b5913743';

		const input: RawCard = [
			{
				f: FULL_STARTING_POSITION,
				v: [1],
				s: ['Opening overview'],
				c: ['King pawn opening'],
			},
			{
				i: img1,
				m: 'e4',
				v: [2],
			},
			{
				i: img2,
				m: 'e5',
				A: ['Ge4', 'Rg1f3'],
			},
		];

		const card = translateRawCard(input, false);
		expect(card.startingComment).toStrictEqual(['Opening overview']);
		expect(card.pgn).toBeDefined();
		expect(card.pgn).toBe('1. e4 e5 *');
		expect(card.isQuestion).toBe(false);

		const game = card.game;
		expect(game).toBeDefined();
		expect(game.length).toBe(3);

		const node0 = game[0];
		expect(node0.fen).toBe(FULL_STARTING_POSITION);
		expect(node0.variations).toStrictEqual([1]);
		expect(node0.annotation.comments).toStrictEqual(['King pawn opening']);

		const node1 = game[1];
		expect(node1.fen).not.toBeDefined();
		expect(node1.move).toBe('e4');
		expect(node1.image).toBe(img1);
		expect(node1.variations).toStrictEqual([2]);
		expect(node1.annotation).toStrictEqual({ comments: [], markers: [] });

		const node2 = game[2];
		expect(node2.fen).not.toBeDefined();
		expect(node2.move).toBe('e5');
		expect(node2.image).toBe(img2);
		expect(node2.variations).toStrictEqual([]);
		expect(node2.annotation).toStrictEqual({
			comments: [],
			markers: [
				{
					colour: 'green',
					from: 'e4',
					type: 'circle',
				},
				{
					colour: 'red',
					from: 'g1',
					to: 'f3',
					type: 'arrow',
				},
			],
		});
	});

	it('allows to be the starting position', () => {
		const input: RawCard = [
			{
				f: FULL_STARTING_POSITION,
				v: [1],
			},
			{
				m: 'Nf3',
			},
		];

		const card = translateRawCard(input, false);
		expect(card.startingComment).toStrictEqual([]);
		expect(card.pgn).toBeDefined();
		expect(card.pgn).toBe('1. Nf3 *');
		expect(card.isQuestion).toBe(false);

		const game = card.game;
		expect(game).toBeDefined();
		expect(game.length).toBe(2);

		const node0 = game[0];
		expect(node0.fen).toBe(FULL_STARTING_POSITION);
		expect(node0.variations).toStrictEqual([1]);
		expect(node0.annotation.comments).toStrictEqual([]);

		const node1 = game[1];
		expect(node1.fen).not.toBeDefined();
		expect(node1.move).toBe('Nf3');
		expect(node1.variations).toStrictEqual([]);
		expect(node1.annotation).toStrictEqual({ comments: [], markers: [] });
	});

	it('throws a human-readable validation error for invalid marker format', () => {
		const input: RawCard = [
			{
				f: FULL_STARTING_POSITION,
				v: [1],
			},
			{
				m: 'e4',
				A: ['xyz'],
			},
		];

		expect(() => translateRawCard(input, false)).toThrow(
			/Invalid card configuration.*Invalid marker format/i,
		);
	});
});
