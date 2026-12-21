import { Chess } from 'chess.js';
import type { Game } from './card';
import { FULL_STARTING_POSITION } from './types';

/**
 * Recursively serializes a graph node and its children, formatting alternative
 * moves at the same node as inline PGN variations.
 */
function serialiseNode(
	game: Game,
	nodeIndex: number,
	chess: Chess,
	isContinuation = false,
): string {
	let output = '';
	const node = game[nodeIndex];
	if (!node.variations || !node.variations.length) {
		return output;
	}

	const isWhite = chess.turn() === 'w';

	if (isWhite) {
		output += `${chess.moveNumber()}. `;
	} else if (!isContinuation) {
		output += `${chess.moveNumber()}... `;
	}

	const [primary, ...altVariations] = node.variations;

	if (!game[primary]) {
		throw new Error(`Game has no variation #${primary}`);
	}
	const move = game[primary].move;
	if (!move) {
		throw new Error('No move for variation!');
	}

	output += move + ' ';

	// Serialise variations.
	for (const v of altVariations) {
		const altChess = new Chess(chess.fen());
		const altMoveNumber = altChess.moveNumber();
		const altIsWhite = altChess.turn() === 'w';

		const altPrefix = altIsWhite
			? `${altMoveNumber}. `
			: `${altMoveNumber}... `;

		const nextNode = game[v];
		if (!nextNode) {
			throw new Error(
				`No next node after '${chess.fen()}', variation #${v}`,
			);
		}
		if (!nextNode.move) {
			throw new Error(
				`No next move after '${chess.fen()}', variation #${v}`,
			);
		}
		let altSubStr = `${altPrefix}${nextNode.move}`;

		if (nextNode.variations) {
			doMove(altChess, nextNode.move);
			const subNext = serialiseNode(game, v, altChess, true);
			if (subNext) altSubStr += ` ${subNext}`;
		}

		output += `(${altSubStr.replace(/ $/, '')}) `;
	}

	doMove(chess, move);

	output += serialiseNode(game, primary, chess, !altVariations.length);

	return output;
}

function doMove(chess: Chess, move: string) {
	try {
		chess.move(move);
	} catch (e) {
		throw new Error(
			`Applying move id '${move}' failed from position '${chess.fen()}': ${e}`,
		);
	}
}

export function gameToPgn(game: Game): string {
	if (!game.length) {
		throw new Error('Cannot serialise empty game.');
	}
	const headers: string[] = [];

	const initialFen = game[0].fen;
	if (typeof initialFen === 'undefined') {
		throw new Error('Cannot serialise game with starting position');
	}

	const chess = new Chess(initialFen);

	if (initialFen !== FULL_STARTING_POSITION) {
		headers.push(`[SetUp "1"]`);
		headers.push(`[FEN "${initialFen}"]`);
	}

	const pgnText = headers.length ? headers.join('\n') + '\n\n' : '';
	let pgnBody = '';

	pgnBody += serialiseNode(game, 0, chess);

	if (chess.isGameOver()) {
		if (chess.isCheckmate()) {
			if (chess.turn() === 'b') {
				pgnBody += '1-0';
			} else {
				pgnBody += '0-1';
			}
		} else {
			pgnBody += '1/2-1/2';
		}
	} else {
		pgnBody += '*';
	}

	return (pgnText + pgnBody.trim()).trim();
}
