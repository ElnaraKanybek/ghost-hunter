import GhostState from "./GhostState.js";

/**
 * Turns tried when looking for a way out, in radians from "straight away
 * from the player": straight first, then wider and wider on both sides.
 * The last ones (about 150°) let a cornered ghost slip past the player.
 */
const ESCAPE_TURNS = [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.1, -2.1, 2.6, -2.6];

/** Seconds to keep a chosen direction before looking again, so it doesn't jitter. */
const COMMIT_TIME = 0.35;

/**
 * Seconds to keep a wide escape (about 90° or more off "away"). Long enough
 * to actually get out of a corner; with a short commit it slid out, turned
 * back toward "away", and slid straight back in.
 */
const ESCAPE_COMMIT_TIME = 1;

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
	 * Takes the open direction closest to straight away from the player. If
	 * every direction is blocked, it keeps running straight away and slides
	 * along the wall.
	 *
	 * @returns {void}
	 */
	pickHeading() {
		const away = this.angleToPlayer() + Math.PI;

		this.heading = this.findOpenHeading(away, ESCAPE_TURNS);

		const turn = Math.abs(this.heading - away);
		this.commitTimer = turn >= 1.5 ? ESCAPE_COMMIT_TIME : COMMIT_TIME;
	}
}
