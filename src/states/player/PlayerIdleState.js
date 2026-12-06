import Animation from "@lib/Animation.js";
import Sprite from "@lib/Sprite.js";
import { ImageName, PlayerStateName } from "@src/enums.js";
import PlayerState from "./PlayerState.js";

/** Breathes in place until a movement key is held. */
export default class PlayerIdleState extends PlayerState {
	/** @type {Record<Facing, Sprite[]>} */
	idleFrames;

	/**
	 * @param {GameServices} game Game services.
	 * @param {Player} player Player that owns this state.
	 */
	constructor(game, player) {
		super(game, player);
		this.idleFrames = this.loadFrames(ImageName.PlayerIdle, 2);
	}

	/**
	 * Starts the idle animation for the way the player is facing.
	 *
	 * @param {unknown} props Transition data.
	 * @returns {void}
	 */
	enter(props) {
		super.enter(props);
		this.animation = new Animation(this.idleFrames[this.player.facing], 0.5);
	}

	/**
	 * Starts walking when a movement key is held.
	 *
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	update(dt) {
		super.update(dt);

		const direction = this.player.getHeldDirection();

		if (direction) {
			this.player.faceToward(direction);
			this.player.stateMachine.change(PlayerStateName.Walk);
		}
	}
}
