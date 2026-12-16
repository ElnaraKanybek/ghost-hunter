import { GHOST_CAPTURED_RISE, GHOST_CAPTURED_TIME } from "@src/config.js";
import GhostState from "./GhostState.js";

/**
 * The ghost's last moments once the beam has caught it: it stops moving on
 * its own, drifts upward and shrinks and fades away. Ghost.render() draws it
 * at captureFade's size and opacity, and PlayState removes it once that
 * reaches 0.
 */
export default class GhostCapturedState extends GhostState {
	/**
	 * @param {unknown} props Transition data.
	 * @returns {void}
	 */
	enter(props) {
		super.enter(props);
		this.ghost.captureFade = 1;
	}

	/**
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	update(dt) {
		const { ghost } = this;

		ghost.captureFade = Math.max(
			0,
			ghost.captureFade - dt / GHOST_CAPTURED_TIME,
		);
		// Straight up, through walls: it's leaving the mansion.
		ghost.position.y -= GHOST_CAPTURED_RISE * dt;
	}
}
