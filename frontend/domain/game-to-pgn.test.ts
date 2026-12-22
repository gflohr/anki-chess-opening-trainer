import { describe, expect, it } from 'vitest';
import type { Game } from './card';
import { gameToPgn } from './game-to-pgn';
import { FULL_STARTING_POSITION } from './types';

describe('Game to PGN', () => {
	describe('Normal operation', () => {
		it('should render a linear game graph with one answer', async () => {
			const game: Game = [
				// Root node.
				{
					fen: FULL_STARTING_POSITION,
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					variations: [1],
				},
				// Node 1.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'd4',
					variations: [2],
				},
				// Node 2.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'd5',
					variations: [3],
				},
				// Node 3.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Bf4',
				},
			];

			const pgn = gameToPgn(game);

			await expect(pgn).toMatchFileSnapshot('__snapshots__/linear.snap');
		});

		it('should honour the initial position', async () => {
			const game: Game = [
				// Root node.
				{
					// After 1. e4 e5.
					fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					variations: [1],
				},
				// Node 1.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf3',
					variations: [2],
				},
				// Node 2.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nc6',
					variations: [3],
				},
				// Node 3.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Bc4',
				},
			];

			const pgn = gameToPgn(game);

			await expect(pgn).toMatchFileSnapshot(
				'__snapshots__/with-initial.snap',
			);
		});

		it('should render a game with simple transpositions', async () => {
			const game: Game = [
				// Root node.
				{
					fen: FULL_STARTING_POSITION,
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					variations: [1, 8],
				},
				// Node 1.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'd4',
					variations: [2],
				},
				// Node 2.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'd5',
					variations: [3],
				},
				// Node 3.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf3',
					variations: [4],
				},
				// Node 4.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf6',
					variations: [5],
				},
				// Node 5.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'c4',
					variations: [6],
				},
				// Node 6.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e6',
					variations: [7, 14],
				},
				// Node 7.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nc3',
				},
				// Node 8.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf3',
					variations: [9],
				},
				// Node 9.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'd5',
					variations: [10],
				},
				// Node 10.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'd4',
					variations: [11],
				},
				// Node 11.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf6',
					variations: [12],
				},
				// Node 12.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'c4',
					variations: [13],
				},
				// Node 13.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e6',
				},
				// Node 14.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'g3',
				},
			];

			const pgn = gameToPgn(game);

			await expect(pgn).toMatchFileSnapshot(
				'__snapshots__/simple-transpositions.snap',
			);
		});

		it('should render a game with London System transpositions', async () => {
			// Base line: 1. d4 d5 2. Bf4 Nf6 3. Nf3 e6 4. e3 Bd6
			// Encode all transpositions between 1. d4 and 4. e3.
			const game: Game = [
				// Root node.
				{
					fen: FULL_STARTING_POSITION,
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					variations: [1],
				},
				// Node 1.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'd4',
					variations: [2, 9, 15],
				},
				// Node 2.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'd5',
					variations: [3, 48],
				},
				// Node 3.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Bf4',
					variations: [4, 57],
				},
				// Node 4.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf6',
					variations: [5],
				},
				// Node 5.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf3',
					variations: [6],
				},
				// Node 6.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e6',
					variations: [7],
				},
				// Node 7.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e3',
					variations: [8],
				},
				// Node 8.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Bd6',
				},
				// Node 9.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf6',
					variations: [10, 17],
				},
				// Node 10.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Bf4',
					variations: [11, 26],
				},
				// Node 11.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'd5',
					variations: [12],
				},
				// Node 12.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf3',
					variations: [13],
				},
				// Node 13.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e6',
					variations: [14],
				},
				// Node 14.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e3',
				},
				// Node 15.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e6',
					variations: [30, 35],
				},
				// Node 16.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e6',
				},
				// Node 17.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf3',
					variations: [18, 22],
				},
				// Node 18.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'd5',
					variations: [19],
				},
				// Node 19.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Bf4',
					variations: [20],
				},
				// Node 20.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e6',
					variations: [21],
				},
				// Node 21.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e3',
				},
				// Node 22.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e6',
					variations: [23],
				},
				// Node 23.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Bf4',
					variations: [24],
				},
				// Node 24.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'd5',
					variations: [25],
				},
				// Node 25.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e3',
				},
				// Node 26.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e6',
					variations: [27],
				},
				// Node 27.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf3',
					variations: [28],
				},
				// Node 28.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'd5',
					variations: [29],
				},
				// Node 29.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e3',
				},
				// Node 30.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Bf4',
					variations: [31, 44],
				},
				// Node 31.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'd5',
					variations: [32],
				},
				// Node 32.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf3',
					variations: [33],
				},
				// Node 33.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf6',
					variations: [34],
				},
				// Node 34.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e3',
				},
				// Node 35.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf3',
					variations: [36, 40],
				},
				// Node 36.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'd5',
					variations: [37],
				},
				// Node 37.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Bf4',
					variations: [38],
				},
				// Node 38.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf6',
					variations: [39],
				},
				// Node 39.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e3',
				},
				// Node 40.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf6',
					variations: [41],
				},
				// Node 41.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Bf4',
					variations: [42],
				},
				// Node 42.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'd5',
					variations: [43],
				},
				// Node 43.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e3',
				},
				// Node 44.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf6',
					variations: [45],
				},
				// Node 45.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf3',
					variations: [46],
				},
				// Node 46.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'd5',
					variations: [47],
				},
				// Node 47.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e3',
				},
				// Node 48.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf3',
					variations: [49, 53],
				},
				// Node 49.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf6',
					variations: [50],
				},
				// Node 50.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Bf4',
					variations: [51],
				},
				// Node 51.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e6',
					variations: [52],
				},
				// Node 52.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e3',
				},
				// Node 53.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e6',
					variations: [54],
				},
				// Node 54.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Bf4',
					variations: [55],
				},
				// Node 55.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf6',
					variations: [56],
				},
				// Node 56.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e3',
				},
				// Node 57.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e6',
					variations: [58],
				},
				// Node 58.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf3',
					variations: [59],
				},
				// Node 59.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf6',
					variations: [60],
				},
				// Node 60.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'e3',
				},
			];

			const pgn = gameToPgn(game);

			await expect(pgn).toMatchFileSnapshot(
				'__snapshots__/london-transpositions.snap',
			);
		});
	});

	describe('Result annotations', () => {
		it('should display a white mate', async () => {
			const game: Game = [
				// Root node.
				{
					fen: '5rk1/5p2/5Bp1/8/8/8/P7/K6R w - - 0 1',
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					variations: [1],
				},
				// Node 1.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Rh8#',
				},
			];

			const pgn = gameToPgn(game);

			expect(pgn.endsWith('1. Rh8# 1-0')).toBe(true);
		});

		it('should display a black mate', async () => {
			const game: Game = [
				// Root node.
				{
					fen: '4k3/8/8/8/4n3/8/6PQ/6RK b - - 0 1',
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					variations: [1],
				},
				// Node 1.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Nf2#',
				},
			];

			const pgn = gameToPgn(game);

			expect(pgn.endsWith('1... Nf2# 0-1')).toBe(true);
		});

		it('should display a draw', async () => {
			const game: Game = [
				// Root node.
				{
					fen: '1r6/8/8/8/pR1R4/k7/8/1K6 w - - 0 1',
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					variations: [1],
				},
				// Node 1.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					move: 'Rxb8',
				},
			];

			const pgn = gameToPgn(game);

			expect(pgn.endsWith('1. Rxb8 1/2-1/2')).toBe(true);
		});
	});

	describe('Comments', () => {
		it('should display comments', () => {});
	});

	describe('Errors', () => {
		it('should throw an exception for a missing variation', () => {
			const game: Game = [
				// Root node.
				{
					fen: FULL_STARTING_POSITION,
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					variations: [1],
				},
			];

			expect(() => gameToPgn(game)).toThrow('Game has no variation #1!');
		});

		it('should throw an error for missing moves', () => {
			const game: Game = [
				// Root node.
				{
					fen: FULL_STARTING_POSITION,
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					variations: [1],
				},
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
				},
			];

			expect(() => gameToPgn(game)).toThrow('No move in variation #1!');
		});

		it('should throw an error for non-existing variations', () => {
			const game: Game = [
				// Root node.
				{
					fen: FULL_STARTING_POSITION,
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					variations: [1, 2],
				},
				{
					move: 'e4',
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
				},
			];

			expect(() => gameToPgn(game)).toThrow(
				`No next node after '${FULL_STARTING_POSITION}', variation #2!`,
			);
		});

		it('should throw an error for non-existing variation moves', () => {
			const game: Game = [
				// Root node.
				{
					fen: FULL_STARTING_POSITION,
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					variations: [1, 2],
				},
				{
					move: 'e4',
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
				},
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
				},
			];

			expect(() => gameToPgn(game)).toThrow(
				`No next move after '${FULL_STARTING_POSITION}', variation #2!`,
			);
		});

		it('should throw an error for illegal moves', () => {
			const game: Game = [
				// Root node.
				{
					fen: FULL_STARTING_POSITION,
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					variations: [1],
				},
				{
					move: 'Ne2',
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
				},
			];

			expect(() => gameToPgn(game)).toThrow(/^At position .*:.*Ne2/);
		});

		it('should throw an error for empty games', () => {
			expect(() => gameToPgn([])).toThrow('Cannot serialise empty game!');
		});

		it('should throw an error for missing start position', () => {
			const game: Game = [
				// Root node.
				{
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
					variations: [1],
				},
				{
					move: 'Ne2',
					nag: [],
					annotation: {
						comments: [],
						markers: [],
					},
				},
			];

			expect(() => gameToPgn(game)).toThrow(
				'Cannot serialise game without starting position!',
			);
		});
	});
});
