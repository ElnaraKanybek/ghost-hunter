import { GHOST_FLEE_SPEED } from "@src/config.js";
import GhostState from "./GhostState.js";

/**
 * Moves straight away from the player. Actor.move() already slides along
 * walls, and when the way is fully blocked (a corner) the ghost tries to
 * slip out sideways instead of sitting still in the beam.
 */
export default class GhostFleeState extends GhostState {
	/** Which way to dodge when cornered: 1 turns left, -1 turns right. */
	dodge = 1;

	/**
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	update(dt) {
		const ghost = this.ghost.center;
		const player = this.ghost.player.center;
		const away = Math.atan2(ghost.y - player.y, ghost.x - player.x);

		if (!this.moveAlong(away, dt, GHOST_FLEE_SPEED)) {
			return;
		}

		// Cornered: slide sideways, and flip sides if that's blocked too.
		if (
			this.moveAlong(away + (this.dodge * Math.PI) / 2, dt, GHOST_FLEE_SPEED)
		) {
			this.dodge = -this.dodge;
		}
	}
}
