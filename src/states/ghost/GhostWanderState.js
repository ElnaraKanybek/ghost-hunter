import { GHOST_MAX_TURN_TIME, GHOST_MIN_TURN_TIME } from "@src/config.js";
import { randomBetween } from "@src/random.js";
import GhostState from "./GhostState.js";

/**
 * Floats in one direction, picking a new random one every few seconds or
 * whenever it bumps into something.
 */
export default class GhostWanderState extends GhostState {
	/** Direction it drifts in, in radians. */
	heading = randomBetween(0, Math.PI * 2);

	/** Seconds until it picks a new heading. */
	turnTimer = 0;

	/**
	 * @param {unknown} props Transition data.
	 * @returns {void}
	 */
	enter(props) {
		super.enter(props);
		// 0 picks a fresh heading on the first update.
		this.turnTimer = 0;
	}

	/**
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	update(dt) {
		this.turnTimer -= dt;

		if (this.turnTimer <= 0) {
			this.heading = randomBetween(0, Math.PI * 2);
			this.turnTimer = randomBetween(GHOST_MIN_TURN_TIME, GHOST_MAX_TURN_TIME);
		}

		if (this.moveAlong(this.heading, dt)) {
			// Turn roughly around, with some randomness.
			this.heading += Math.PI + randomBetween(-0.5, 0.5);
		}
	}
}
