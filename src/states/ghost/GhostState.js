import State from "@lib/State.js";
import Vector from "@lib/Vector.js";

/** How far ahead, in pixels, a direction must be clear to count as open. */
const LOOK_AHEAD = 24;

/**
 * Base state for one ghost behaviour. Each state decides how the ghost
 * moves; the ghost itself decides which state it is in (Ghost.chooseState).
 *
 * @template [Props=unknown] Transition data type.
 * @extends {State<Props>}
 */
export default class GhostState extends State {
	/** @type {Ghost} */
	ghost;

	/**
	 * @param {GameServices} game Game services.
	 * @param {Ghost} ghost Ghost that owns this state.
	 */
	constructor(game, ghost) {
		super(game);
		this.ghost = ghost;
	}

	/**
	 * Floats the ghost along an angle.
	 *
	 * @param {number} angle Direction in radians, like Math.atan2.
	 * @param {number} dt Elapsed seconds.
	 * @param {number} [speed=this.ghost.speed] Pixels per second.
	 * @returns {boolean} Whether something blocked the move.
	 */
	moveAlong(angle, dt, speed = this.ghost.speed) {
		const distance = speed * dt;

		return this.ghost.move(
			Math.cos(angle) * distance,
			Math.sin(angle) * distance,
		);
	}

	/**
	 * Finds a direction close to `goal` that isn't blocked by a wall. Tries
	 * `goal` turned by each of `turns` in order and takes the first open one,
	 * so the list decides how far off course the ghost is willing to go.
	 *
	 * @param {number} goal Direction it wants to go, in radians.
	 * @param {number[]} turns Turns to try, in radians, best first.
	 * @returns {number} Direction to move in, or `goal` if nothing is open.
	 */
	findOpenHeading(goal, turns) {
		const turn = turns.find((offset) => this.isOpen(goal + offset));

		return goal + (turn ?? 0);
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

	/**
	 * Direction from the ghost to the player.
	 *
	 * @returns {number} Angle in radians, like Math.atan2.
	 */
	angleToPlayer() {
		const ghost = this.ghost.center;
		const player = this.ghost.player.center;

		return Math.atan2(player.y - ghost.y, player.x - ghost.x);
	}
}
