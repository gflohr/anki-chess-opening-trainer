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
	const isWhite = chess.turn() === 'w';

	if (isWhite) {
		output += `${chess.moveNumber()}. `;
	} else if (!isContinuation) {
		output += `${chess.moveNumber()}... `;
	}

	const node = game[nodeIndex];
	const variations = node.variations;
	if (variations) {
		const [primary, ..._altVariations] = variations;

		const move = game[primary].move;
		if (!move) {
			throw new Error('No move for variation!');
		}

		doMove(chess, move);

		output += move + ' ';

		output += serialiseNode(game, primary, chess, !_altVariations.length);
	}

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
			if (chess.turn() === 'w') {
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
