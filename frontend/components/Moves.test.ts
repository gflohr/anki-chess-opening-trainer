import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import Moves from '../components/Moves.svelte';
import type { Card } from '../domain/card.js';
import { FULL_STARTING_POSITION } from '../domain/types';

describe('Moves Component', () => {
	describe('Question Side', () => {
		const mockCard: Partial<Card> = {
			isQuestion: true,
			game: [
				{
					fen: FULL_STARTING_POSITION,
					variations: [1],
					next: 1,
				},
				{
					move: 'e4',
					variations: [2],
					next: 2,
					prev: 0,
				},
				{
					move: 'e5',
					variations: [3, 4],
					image: 'question.svg',
					next: 3,
					prev: 1,
				},
				{
					move: 'Nf3',
					image: 'answer1.svg',
					next: 4,
					prev: 2,
				},
				{
					move: 'Bc4',
					image: 'answer2.svg',
					prev: 3,
				},
			],
		} as Partial<Card>;

		it('renders question moves correctly and hides answers', () => {
			render(Moves, { pcard: mockCard, questionNode: mockCard.game![2] });

			expect(screen.queryByText('e4')).not.toBeNull();
			expect(screen.queryByText('e5')).not.toBeNull();
			expect(screen.queryByText('Nf3')).toBeNull();
			expect(screen.queryByText('Bc4')).toBeNull();
		});

		it('sets the final leaf as active and non-clickable by default on the question side', () => {
			render(Moves, {
				pcard: mockCard,
				questionNode: mockCard.game![2],
				selectedBoardId: 2,
			});

			const e4Cell = screen.getByText('e4').closest('td');
			const e5Cell = screen.getByText('e5').closest('td');

			// Non-leaf (e4) should be clickable (since it's not active)
			expect(e4Cell?.classList.contains('clickable')).toBe(true);
			expect(e4Cell?.classList.contains('active-move')).toBe(false);

			// Final leaf (e5) should be active and NOT clickable
			expect(e5Cell?.classList.contains('clickable')).toBe(false);
			expect(e5Cell?.classList.contains('active-move')).toBe(true);
		});
	});

	describe('Answer Side', () => {
		const mockCard: Partial<Card> = {
			isQuestion: false,
			game: [
				{
					fen: FULL_STARTING_POSITION,
					variations: [1],
				},
				{
					move: 'e4',
					variations: [2],
				},
				{
					move: 'e5',
					variations: [3, 4],
					image: 'question.svg',
				},
				{
					move: 'Nf3',
					image: 'answer1.svg',
					status: 'missing',
				},
				{
					move: 'Bc4',
					image: 'answer2.svg',
					status: 'correct',
				},
			],
			firstMove: 'w',
		} as Partial<Card>;

		it('renders question and answer moves correctly', () => {
			render(Moves, { pcard: mockCard, questionNode: mockCard.game![2] });

			expect(screen.queryByText('e4')).not.toBeNull();
			expect(screen.queryByText('e5')).not.toBeNull();
			expect(screen.queryByText('Nf3')).not.toBeNull();
			expect(screen.queryByText('Bc4')).not.toBeNull();
		});

		it('sets the first answer as active and non-clickable by default on the answer side', () => {
			render(Moves, {
				pcard: mockCard,
				questionNode: mockCard.game![2],
				selectedBoardId: 3,
			});

			const e4Cell = screen.getByText('e4').closest('td');
			const e5Cell = screen.getByText('e5').closest('td');
			const nf3Cell = screen.getByText('Nf3').closest('td');
			const bc4Cell = screen.getByText('Bc4').closest('td');

			// History move (e4) should be clickable (since it's not active).
			expect(e4Cell?.classList.contains('clickable')).toBe(true);
			expect(e4Cell?.classList.contains('active-move')).toBe(false);

			// Final question move (e5) should not be active but clickable.
			expect(e5Cell?.classList.contains('clickable')).toBe(true);
			expect(e5Cell?.classList.contains('active-move')).toBe(false);

			// First answer move (Nf3) should be active but not clickable.
			expect(nf3Cell?.classList.contains('clickable')).toBe(false);
			expect(nf3Cell?.classList.contains('active-move')).toBe(true);

			// Second answer move (Bc4) should not be active but clickable.
			expect(bc4Cell?.classList.contains('clickable')).toBe(true);
			expect(bc4Cell?.classList.contains('active-move')).toBe(false);
		});

		it('allows clicking the question move', async () => {
			render(Moves, {
				pcard: mockCard,
				questionNode: mockCard.game![2],
				selectedBoardId: 3,
			});

			const e5Cell = screen.getByText('e5').closest('td');
			const nf3Cell = screen.getByText('Nf3').closest('td');
			const bc4Cell = screen.getByText('Bc4').closest('td');

			await userEvent.click(e5Cell!);

			// Final question move (e5) should now be active but not clickable.
			expect(e5Cell?.classList.contains('clickable')).toBe(false);
			expect(e5Cell?.classList.contains('active-move')).toBe(true);

			// First answer move (Nf3) should not be active but clickable.
			expect(nf3Cell?.classList.contains('clickable')).toBe(true);
			expect(nf3Cell?.classList.contains('active-move')).toBe(false);

			// Second answer move (Bc4) should not be active but clickable.
			expect(bc4Cell?.classList.contains('clickable')).toBe(true);
			expect(bc4Cell?.classList.contains('active-move')).toBe(false);
		});

		it('allows clicking the other answer move', async () => {
			render(Moves, {
				pcard: mockCard,
				questionNode: mockCard.game![2],
				selectedBoardId: 3,
			});

			const e5Cell = screen.getByText('e5').closest('td');
			const nf3Cell = screen.getByText('Nf3').closest('td');
			const bc4Cell = screen.getByText('Bc4').closest('td');

			await userEvent.click(bc4Cell!);

			// Final question move (e5) should not be active but clickable.
			expect(e5Cell?.classList.contains('clickable')).toBe(true);
			expect(e5Cell?.classList.contains('active-move')).toBe(false);

			// First answer move (Nf3) should not be active but clickable.
			expect(nf3Cell?.classList.contains('clickable')).toBe(true);
			expect(nf3Cell?.classList.contains('active-move')).toBe(false);

			// Second answer move (Bc4) should be active but not clickable.
			expect(bc4Cell?.classList.contains('clickable')).toBe(false);
			expect(bc4Cell?.classList.contains('active-move')).toBe(true);
		});
	});
});
