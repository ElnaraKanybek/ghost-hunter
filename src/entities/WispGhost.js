import Ghost from "./Ghost.js";

/** Row of the white ghost on the 11-colour ghost sheet. */
const WHITE_ROW = 3;

/**
 * The most common ghost. It only wanders, so it's the easiest to capture
 * and the one a new player learns on. It keeps the base ghost's
 * chooseState(), which always wanders, and only changes its colour.
 */
export default class WispGhost extends Ghost {
	/** @returns {number} Row on the ghost sheet. */
	get spriteRow() {
		return WHITE_ROW;
	}
}
