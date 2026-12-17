import GhostState from "./GhostState.js";

/**
 * The state a ghost ends in once the beam has caught it. It stops moving and
 * wandering for good; PlayState bursts particles out of it and removes it at
 * the end of the same frame, so it vanishes the moment it's caught.
 */
export default class GhostCapturedState extends GhostState {
	/**
	 * Does nothing: a captured ghost no longer moves.
	 *
	 * @param {number} _dt Elapsed seconds.
	 * @returns {void}
	 */
	update(_dt) {}
}
