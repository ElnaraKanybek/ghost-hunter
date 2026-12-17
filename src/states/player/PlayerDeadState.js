import Animation from "@lib/Animation.js";
import Sprite from "@lib/Sprite.js";
import { PLAYER_DEATH_FRAME_TIME } from "@src/config.js";
import { ImageName } from "@src/enums.js";
import PlayerState from "./PlayerState.js";

/**
 * Collapses to the floor once, facing the way the player last walked, and
 * stays there. Movement keys do nothing anymore.
 */
export default class PlayerDeadState extends PlayerState {
	/** @type {Record<Facing, Sprite[]>} */
	deathFrames;

	/**
	 * @param {GameServices} game Game services.
	 * @param {Player} player Player that owns this state.
	 */
	constructor(game, player) {
		super(game, player);
		this.deathFrames = this.loadFrames(ImageName.PlayerDeath, 4);
	}

	/**
	 * Plays the fall once; the last frame (lying down) stays after that.
	 *
	 * @param {unknown} props Transition data.
	 * @returns {void}
	 */
	enter(props) {
		super.enter(props);
		this.animation = new Animation(
			this.deathFrames[this.player.facing],
			PLAYER_DEATH_FRAME_TIME,
			1,
		);
	}
}
