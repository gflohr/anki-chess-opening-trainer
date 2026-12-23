import { Chess, Move } from 'chess.js';
import type { GameNode } from './types';

export interface NavLookup {
	prev: number | null;
	next: number | null;
}

export interface MoveCell {
	id: number;
	move: string;
	clickable?: boolean;
	active?: boolean;
	status?: 'correct' | 'wrong' | 'missing';
}

export interface MoveRow {
	moveNumber: number | null;
	white?: MoveCell;
	black?: MoveCell;
}

export class GameGraphService {
	constructor(
		private readonly game: GameNode[],
		private readonly questionNode?: GameNode,
		private readonly isQuestion = false,
	) {}

	/**
	 * Group played history moves into pairs of (White, Black) cells.
	 */
	generateMoveRows(selectedBoardId: number | null, firstMove: 'w' | 'b') {
		const rows: MoveRow[] = [];

		let currentRow: MoveRow | undefined = undefined;
		let isWhite = firstMove === 'w';
		let moveNumber: number;
		let node = this.game[0];

		if (node.fen === '') {
			moveNumber = 1;
		} else if (node.fen) {
			moveNumber = new Chess(node.fen).moveNumber();
		} else {
			moveNumber = 1;
		}

		while (node.variations?.length) {
			if (!currentRow) {
				currentRow = {
					moveNumber,
				};
			}

			if (isWhite && currentRow.white) {
				rows.push(currentRow);
				currentRow = { moveNumber };
			} else if (currentRow.black) {
				rows.push(currentRow);
				currentRow = { moveNumber };
			}

			const mainIndex = node.variations[0];
			const nextNode = this.game[mainIndex];
			const cell: MoveCell = {
				id: mainIndex,
				move: nextNode.move!,
			};
			cell.active = mainIndex === selectedBoardId;
			cell.clickable = !cell.active;

			if (isWhite) {
				currentRow.white = cell;
			} else {
				currentRow.black = cell;
				rows.push(currentRow);
				currentRow = undefined;
				++moveNumber;
			}

			isWhite = !isWhite;
			if (nextNode === this.questionNode) {
				break;
			}
			node = this.game[node.variations[0]];
		}

		if (!this.isQuestion && this.questionNode?.variations) {
			for (const i of this.questionNode.variations) {
				const answer = this.game[i];
				const active = i === selectedBoardId;
				const cell: MoveCell = {
					id: i,
					move: answer.move!,
					active,
					clickable: !active,
					status: answer.status,
				};

				currentRow ??= { moveNumber };

				if (isWhite) {
					currentRow.white = cell;
				} else {
					currentRow.black = cell;
				}

				rows.push(currentRow);

				currentRow = undefined;
			}
		}

		if (currentRow) {
			rows.push(currentRow);
		}

		return rows;
	}
}
