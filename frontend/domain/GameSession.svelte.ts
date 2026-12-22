// frontend/domain/GameSession.svelte.ts
import type { Game } from './card.js';

export class GameSession {
	// Reactive State.
	game = $state<Game>([]);

	constructor(initialGame: Game) {
		this.game = initialGame;
	}
}
