<script lang="ts">
	import Header from './components/Header.svelte';
	import Moves from './components/Moves.svelte';
	import Toolbar from './components/Toolbar.svelte';
	import type { Card } from './domain/card.js';

	function makeImagePath(short?: string): string | undefined {
		if (short) {
			return `/chess-opening-trainer-${short}.svg`;
		}
	}

	let { card = {} }: { card?: Partial<Card> } = $props();

	let movesComponent: Moves;

	// Theme state lives here, bound to the Header component.
	let isLight = $state(false);
	let isBoardHidden = $state(false);
	let canGoBackwards = $state(true);
	let canGoForward = $state(true);

	let selectedBoardId = $state<number | null>(null);
	let questionNode = $derived.by(() => {
		if (card.game) {
			// Find the first card without a next pointer. This must be
			// a question.
			const answerIndex = card.game.findIndex(n => !n.next);
			if (answerIndex < 0) {
				throw new Error('Cannot find any answer on card!');
			}
			const node = card.game.find(n => n.variations?.includes(answerIndex));
			if (!node) {
				throw new Error('Cannot find question on card!');
			}

			return node;
		}
	});
	let boardImg = $derived.by(() => {
		if (questionNode && card.game) {
			if (selectedBoardId === null) {
				if (card.isQuestion) {
					return makeImagePath(questionNode.image) ?? '';
				} else {
					return makeImagePath(card.game[questionNode.variations![0]].image) ?? '';
				}
			}

			return makeImagePath(card.game[selectedBoardId].image) ?? '';
		}

		return '';
	});

	let analyseLink = $derived.by(() => {
		if (card.isQuestion) return null;

		if (card.pgn) {
			return `https://lichess.org/analysis/pgn/${encodeURIComponent(card.pgn)}`;
		} else {
			return null;
		}
	})

	// Apply the theme attribute to the body whenever `isLight` changes.
	$effect(() => {
		document.documentElement.setAttribute('data-theme', isLight ? 'light' : 'dark');
	});
</script>

<Header
	bind:isLight
	bind:analyseLink
/>

<!-- App Container -->
<main class="app-container">
	<!-- Chessboard Display Section -->
	<section class="board-section">
		{#if !isBoardHidden}
			<div class="board-wrapper">
				<div id="board" class="chessboard-wrapper">
					<img src={boardImg} alt="Chess board" />
				</div>
			</div>
		{:else}
			<div class="board-hidden-placeholder"></div>
		{/if}
	</section>

	<section class="moves-section">
		<Moves
			pcard={card}
			bind:this={movesComponent}
			bind:selectedBoardId
			bind:canGoBackwards
			bind:canGoForward
			bind:questionNode
		/>
		<Toolbar
			bind:isBoardHidden
			{canGoBackwards}
			{canGoForward}
			onToggleBoard={() => isBoardHidden = !isBoardHidden}
			onNavigate={(action) => {
				switch (action) {
					case 'start':
						movesComponent.goToStart();
						break;
					case 'previous':
						movesComponent.previousMove();
						break;
					case 'next':
						movesComponent.nextMove();
						break;
					case 'end':
						movesComponent.goToEnd();
						break;
				}
			}}
		/>
	</section>

</main>
