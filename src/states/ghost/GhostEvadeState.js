import { GHOST_EVADE_SPEED } from "@src/config.js";
import GhostState from "./GhostState.js";

/**
 * Turns tried when the sidestep is blocked by a wall, in radians. Going
 * backward (toward the player) is allowed as a last resort, because staying
 * in the beam is worse.
 */
const DODGE_TURNS = [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3];

/** How far from "away from the player" the dodge goes, in radians (120°). */
const DODGE_ANGLE = (2 * Math.PI) / 3;

/**
 * Sidesteps out of the flashlight beam. Running straight away doesn't work,
 * since the beam points right at the ghost, so it cuts across the beam
 * toward whichever edge is closer, closing in on the player as it goes.
 */
export default class GhostEvadeState extends GhostState {
	/**
	 * Which side of the beam she dodges to, +1 or -1. It's picked once when
	 * the dodge starts: picking it every frame made her flip back and forth
	 * when she was near the beam's middle or the player swung the beam after
	 * her.
	 */
	side = 1;

	/**
	 * @param {unknown} props Transition data.
	 * @returns {void}
	 */
	enter(props) {
		super.enter(props);
		const fromPlayer = this.angleToPlayer() + Math.PI;
		const beam = this.ghost.player.aimAngle;

		// Which side of the beam's middle she's on. Wrapping with
		// atan2(sin, cos) keeps the difference between -PI and PI.
		const offset = Math.atan2(
			Math.sin(fromPlayer - beam),
			Math.cos(fromPlayer - beam),
		);
		this.side = offset >= 0 ? 1 : -1;
	}

	/**
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	update(dt) {
		const fromPlayer = this.angleToPlayer() + Math.PI;

		// Mostly across the beam, but cutting in toward the player: the closer
		// she gets, the faster she crosses the beam's edge, and she ends up
		// next to the player instead of running away. 120° from "away from
		// the player" on her side is 60° off "straight at them".
		const sidestep = fromPlayer + this.side * DODGE_ANGLE;
		const heading = this.findOpenHeading(sidestep, DODGE_TURNS);

		this.moveAlong(heading, dt, GHOST_EVADE_SPEED);
	}
}
