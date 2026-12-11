import { SHY_CALM_TIME } from "@src/config.js";
import { GhostStateName } from "@src/enums.js";
import Ghost from "./Ghost.js";

/** Row of the green ghost on the 11-colour ghost sheet. */
const GREEN_ROW = 1;

/**
 * A timid ghost that flees the flashlight. While the beam is on it, and for
 * SHY_CALM_TIME seconds after it leaves, it runs away from the player; then
 * it calms down and wanders again. It flees slower than the player walks,
 * so capturing it means chasing it and keeping the beam on it.
 */
export default class ShyGhost extends Ghost {
	/** Seconds left before it stops fleeing. */
	calmTimer = 0;

	/** @returns {number} Row on the ghost sheet. */
	get spriteRow() {
		return GREEN_ROW;
	}

	/**
	 * Restarts the calm-down timer every frame it's lit, then runs the normal
	 * ghost update (which calls chooseState()).
	 *
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	update(dt) {
		this.calmTimer = this.isLit
			? SHY_CALM_TIME
			: Math.max(0, this.calmTimer - dt);
		super.update(dt);
	}

	/** @returns {GhostStateNames} Flee while scared, otherwise wander. */
	chooseState() {
		return this.calmTimer > 0 ? GhostStateName.Flee : GhostStateName.Wander;
	}
}
