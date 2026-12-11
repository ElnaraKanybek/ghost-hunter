import State from "@lib/State.js";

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
}
