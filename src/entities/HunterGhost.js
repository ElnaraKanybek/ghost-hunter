import { HUNTER_CHASE_RANGE, HUNTER_SPEED } from "@src/config.js";
import { GhostStateName } from "@src/enums.js";
import Ghost from "./Ghost.js";

/**
 * The ghost maid, the most dangerous ghost. While the beam is off her and
 * the player is within HUNTER_CHASE_RANGE pixels, she chases them; the
 * moment the beam finds her, she stops chasing and drifts. Keeping her in
 * the light is the only way to stay safe and to capture her.
 */
export default class HunterGhost extends Ghost {
	/** Faster than other ghosts, but slower than the player (70). */
	speed = HUNTER_SPEED;

	/** @returns {GhostStateNames} Chase when unlit and close, otherwise wander. */
	chooseState() {
		return !this.isLit && this.isPlayerInRange()
			? GhostStateName.Chase
			: GhostStateName.Wander;
	}

	/** @returns {boolean} Whether the player is close enough to hunt. */
	isPlayerInRange() {
		const ghost = this.center;
		const player = this.player.center;

		return (
			Math.hypot(player.x - ghost.x, player.y - ghost.y) <= HUNTER_CHASE_RANGE
		);
	}
}
