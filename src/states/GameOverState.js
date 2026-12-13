import { ImageName, StateName } from "@src/enums.js";
import EndScreenState from "./EndScreenState.js";

/**
 * Shown when the player runs out of hearts. The image says "Press Enter to
 * retry", so Enter starts a new game.
 *
 * @extends {EndScreenState}
 */
export default class GameOverState extends EndScreenState {
	/** @returns {string} The game over image. */
	get backgroundImage() {
		return ImageName.GameOverBackground;
	}

	/** @returns {string} Enter retries straight away. */
	get nextState() {
		return StateName.Play;
	}
}
