import Animation from "@lib/Animation.js";
import Sprite from "@lib/Sprite.js";
import { ImageName, PlayerStateName } from "@src/enums.js";
import PlayerState from "./PlayerState.js";

/** Moves the player from held input, in 8 directions. */
export default class PlayerWalkState extends PlayerState {
	/** @type {Record<Facing, Sprite[]>} */
	walkFrames;

	/**
	 * @param {GameServices} game Game services.
	 * @param {Player} player Player that owns this state.
	 */
	constructor(game, player) {
		super(game, player);
		this.walkFrames = this.loadFrames(ImageName.PlayerWalk, 4);
	}

	/**
	 * @param {unknown} props Transition data.
	 * @returns {void}
	 */
	enter(props) {
		super.enter(props);
		this.restartWalkAnimation();
	}

	/**
	 * Follows the held keys, or goes back to idle when none are held.
	 *
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	update(dt) {
		super.update(dt);

		const direction = this.player.getHeldDirection();

		if (!direction) {
			this.player.stateMachine.change(PlayerStateName.Idle);
			return;
		}

		if (this.player.faceToward(direction)) {
			this.restartWalkAnimation();
		}

		// Dividing by the length keeps diagonals from being ~1.4x faster.
		const distance = this.player.speed * dt;
		const length = Math.hypot(direction.x, direction.y);
		this.player.move(
			(direction.x / length) * distance,
			(direction.y / length) * distance,
		);
	}

	/** Starts the walk cycle for the way the player is facing. @returns {void} */
	restartWalkAnimation() {
		this.animation = new Animation(this.walkFrames[this.player.facing], 0.12);
	}
}
