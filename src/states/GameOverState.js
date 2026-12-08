import { ImageName } from "@src/enums.js";
import EndScreenState from "./EndScreenState.js";

/** Shown when the player's health reaches 0. */
export default class GameOverState extends EndScreenState {
	/** @returns {string} The game over image. */
	get backgroundImage() {
		return ImageName.GameOverBackground;
	}
}
