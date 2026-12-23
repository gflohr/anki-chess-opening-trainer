import { describe, expect, it } from 'vitest';
import { GameGraphService } from './game-graph-service';
import { FULL_STARTING_POSITION, type GameNode } from './types';

const MID_FEN = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2';

describe('GameGraphService', () => {
	const baseGame: GameNode[] = [
		{ fen: FULL_STARTING_POSITION, variations: [1] } as GameNode,
		{ move: 'e4', variations: [2] } as GameNode,
		{ move: 'e5', variations: [3, 4] } as GameNode,
		{ move: 'Nf3' } as GameNode,
		{ move: 'Bc4' } as GameNode,
	];

	describe('generateMoveRows', () => {
		it('groups moves into White/Black rows and appends answer variations on the answer side', () => {
			const service = new GameGraphService(baseGame, baseGame[2], false);

			const rows = service.generateMoveRows(2, 'w');

			expect(rows).toEqual([
				{
					moveNumber: 1,
					white: {
						id: 1,
						move: 'e4',
						active: false,
						clickable: true,
					},
					black: {
						id: 2,
						move: 'e5',
						active: true,
						clickable: false,
					},
				},
				{
					moveNumber: 2,
					white: {
						id: 3,
						move: 'Nf3',
						active: false,
						clickable: true,
						status: undefined,
					},
				},
				{
					moveNumber: 2,
					white: {
						id: 4,
						move: 'Bc4',
						active: false,
						clickable: true,
						status: undefined,
					},
				},
			]);
		});

		it('stops at questionNode and omits answer variations on the question side', () => {
			const service = new GameGraphService(baseGame, baseGame[2], true);

			const rows = service.generateMoveRows(1, 'w');

			expect(rows).toEqual([
				{
					moveNumber: 1,
					white: {
						id: 1,
						move: 'e4',
						active: true,
						clickable: false,
					},
					black: {
						id: 2,
						move: 'e5',
						active: false,
						clickable: true,
					},
				},
			]);
		});

		it('respects firstMove when starting on Black', () => {
			const game: GameNode[] = [
				{ fen: '', variations: [1] } as GameNode,
				{ move: 'c5', variations: [2] } as GameNode,
				{ move: 'Nf3' } as GameNode,
			];
			const service = new GameGraphService(game, undefined, true);

			const rows = service.generateMoveRows(null, 'b');

			expect(rows).toEqual([
				{
					moveNumber: 1,
					black: {
						id: 1,
						move: 'c5',
						active: false,
						clickable: true,
					},
				},
				{
					moveNumber: 2,
					white: {
						id: 2,
						move: 'Nf3',
						active: false,
						clickable: true,
					},
				},
			]);
		});

		it('derives the starting moveNumber from node 0 FEN', () => {
			const game: GameNode[] = [
				{ fen: MID_FEN, variations: [1] } as GameNode,
				{ move: 'Nc6', variations: [2] } as GameNode,
				{ move: 'Bb5' } as GameNode,
			];
			const service = new GameGraphService(game, undefined, true);

			const rows = service.generateMoveRows(1, 'b');

			expect(rows).toEqual([
				{
					moveNumber: 2,
					black: {
						id: 1,
						move: 'Nc6',
						active: true,
						clickable: false,
					},
				},
				{
					moveNumber: 3,
					white: {
						id: 2,
						move: 'Bb5',
						active: false,
						clickable: true,
					},
				},
			]);
		});
	});
});
