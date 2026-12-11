import Vector from "@lib/Vector.js";
import GhostState from "./GhostState.js";

/**
 * Turns tried when looking for a way out, in radians from "straight away
 * from the player": straight first, then wider and wider on both sides.
 * The last ones (about 150°) let a cornered ghost slip past the player.
 */
const ESCAPE_TURNS = [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.1, -2.1, 2.6, -2.6];

/** How far ahead, in pixels, a direction must be clear to count as a way out. */
const LOOK_AHEAD = 24;

/** Seconds to keep a chosen direction before looking again, so it doesn't jitter. */
const COMMIT_TIME = 0.35;

/**
 * Runs from the player. Instead of only running straight away (which drives
 * the ghost into corners), it looks a little ahead in several directions and
 * takes the one closest to "away" that isn't blocked by a wall.
 */
export default class GhostFleeState extends GhostState {
	/** Direction it's running in, in radians. */
	heading = 0;

	/** Seconds until it looks for a new way out. */
	commitTimer = 0;

	/**
	 * @param {unknown} props Transition data.
	 * @returns {void}
	 */
	enter(props) {
		super.enter(props);
		// 0 picks a way out on the first update.
		this.commitTimer = 0;
	}

	/**
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	update(dt) {
		this.commitTimer -= dt;

		if (this.commitTimer <= 0) {
			this.pickHeading();
		}

		// Ran into something anyway: look again right away.
		if (this.moveAlong(this.heading, dt, this.ghost.fleeSpeed)) {
			this.pickHeading();
		}
	}

	/**
	 * Takes the first open direction in ESCAPE_TURNS. If every direction is
	 * blocked, it keeps running straight away and slides along the wall.
	 *
	 * @returns {void}
	 */
	pickHeading() {
		const ghost = this.ghost.center;
		const player = this.ghost.player.center;
		const away = Math.atan2(ghost.y - player.y, ghost.x - player.x);

		const turn = ESCAPE_TURNS.find((offset) => this.isOpen(away + offset));
		this.heading = away + (turn ?? 0);
		this.commitTimer = COMMIT_TIME;
	}

	/**
	 * Checks a few points along a direction, so a wall halfway counts as blocked.
	 *
	 * @param {number} angle Direction to check, in radians.
	 * @returns {boolean} Whether the ghost could move LOOK_AHEAD pixels that way.
	 */
	isOpen(angle) {
		const { position } = this.ghost;

		for (let step = 6; step <= LOOK_AHEAD; step += 6) {
			const ahead = new Vector(
				position.x + Math.cos(angle) * step,
				position.y + Math.sin(angle) * step,
			);

			if (!this.ghost.canOccupy(ahead)) {
				return false;
			}
		}

		return true;
	}
}
