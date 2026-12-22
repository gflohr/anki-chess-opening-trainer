import { BLACK, Chess } from 'chess.js';
import * as v from 'valibot';

import { gameToPgn } from './game-to-pgn';
import type { GameNode, Marker, MarkerColour, Square } from './types';

/**
 * Validates raw configuration as passed on the card body.
 */
const rawCardSchema = v.array(
	v.object({
		/**
		 * FEN of the position, if known. The starting position of standard
		 * chess is represented by the empty string.
		 */
		f: v.optional(v.string()),

		/**
		 * Colour to move, if no FEN is given.
		 */
		C: v.optional(v.pipe(v.string(), v.picklist(['w', 'b']))),

		/**
		 * SVG image, if present. Optional. Prefix and extension are omitted.
		 */
		i: v.optional(v.pipe(v.string(), v.length(54))),

		/** Move in SAN leading to here, if not root. */
		m: v.optional(v.pipe(v.string(), v.minLength(2))),

		/** List of indexes of child nodes. */
		v: v.optional(v.array(v.pipe(v.number(), v.integer(), v.minValue(1)))),

		/**
		 * Optional starting comment. FIXME! We only support starting comments
		 * before the first move, and these are then game comments.
		 */
		s: v.optional(v.array(v.pipe(v.string()))),

		/** Optional comment. */
		c: v.optional(v.array(v.pipe(v.string()))),

		/** Optional array of NAGs. */
		n: v.optional(v.array(v.pipe(v.number(), v.integer(), v.minValue(1)))),

		/** Previous node. */
		p: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0))),

		/** Next node. */
		x: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0))),

		/** Array of arrows and circles. */
		A: v.optional(
			v.array(
				v.pipe(
					v.string(),
					v.regex(
						/^[RGBY][a-h][1-8]([a-h][1-8])?$/,
						'Invalid marker format',
					),
				),
			),
		),
	}),
);

export type RawCard = v.InferOutput<typeof rawCardSchema>;

export type Game = GameNode[];

export interface Card {
	startingComment: string[];
	game: Game;
	pgn?: string;
	isQuestion: boolean;
	firstMove: 'w' | 'b';
}

function translateRawMarker(raw: string): Marker {
	const from = `${raw[1]}${raw[2]}` as Square;

	let colour: MarkerColour;
	switch (raw[0]) {
		case 'B':
			colour = 'blue';
			break;
		case 'Y':
			colour = 'yellow';
			break;
		case 'R':
			colour = 'red';
			break;
		default:
			colour = 'green';
			break;
	}

	if (raw.length === 5) {
		return {
			type: 'arrow',
			colour,
			from,
			to: `${raw[3]}${raw[4]}` as Square,
		};
	} else {
		return {
			type: 'circle',
			colour,
			from,
		};
	}
}

export function translateRawCard(input: unknown, isQuestion: boolean): Card {
	const result = v.safeParse(rawCardSchema, input);

	if (!result.success) {
		const errorMessage = result.issues
			.map(issue => {
				const path = issue.path
					? issue.path.map(p => p.key).join('.')
					: '';

				const message = `${issue.message} ('${issue.input}');`;
				return path ? `${path}: ${message}` : message;
			})
			.join('; ');
		throw new Error(`Invalid card configuration: ${errorMessage}`);
	}

	const raw = result.output;

	if (!raw.length) {
		throw new Error('Invalid card configuration: empty game');
	}

	let colour: 'w' | 'b';

	if (raw[0].C) {
		colour = raw[0].C;
	} else if (raw[0].f === '') {
		colour = 'w';
	} else if (raw[0].f) {
		const chess = new Chess(raw[0].f);
		if (chess.turn() === BLACK) {
			colour = 'b';
		} else {
			colour = 'w';
		}
	} else {
		throw new Error('Invalid card configuration: Cannot determine side to move!');
	}

	const card: Card = {
		startingComment: raw.length && raw[0].s ? raw[0].s : [],
		game: [],
		isQuestion,
		firstMove: colour,
	};

	for (const rawNode of raw) {
		const node: GameNode = {
			fen: rawNode.f,
			image: rawNode.i,
			move: rawNode.m,
			variations: [...(rawNode.v ?? [])],
			nag: [],
			prev: rawNode.p,
			next: rawNode.x,
			annotation: {
				comments: [...(rawNode.c ?? [])],
				markers: [],
			},
		};

		if (rawNode.A) {
			for (const rawMarker of rawNode.A) {
				node.annotation.markers.push(translateRawMarker(rawMarker));
			}
		}

		card.game.push(node);
	}

	if (card.game.length && card.game[0].fen) {
		try {
			card.pgn = gameToPgn(card.game);
		} catch (e) {
			console.error('Error generating PGN from game graph:', e);
		}
	}

	return card;
}
