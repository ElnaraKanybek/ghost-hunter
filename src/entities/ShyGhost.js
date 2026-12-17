import { GHOST_LAUGH_SOUNDS } from "@src/assets.js";
import {
	SHY_CALM_TIME,
	SHY_VANISH_COOLDOWN,
	SHY_VANISH_MAX_DELAY,
	SHY_VANISH_MIN_DELAY,
	SHY_VANISH_TIME,
	SHY_VANISHED_SPEED,
} from "@src/config.js";
import { GhostStateName } from "@src/enums.js";
import { pickRandom, randomBetween } from "@src/random.js";
import Ghost from "./Ghost.js";

/** Row of the green ghost on the 11-colour ghost sheet. */
const GREEN_ROW = 1;

/**
 * A timid, tricky ghost that flees the flashlight. While the beam is on it,
 * and for SHY_CALM_TIME seconds after it leaves, it runs away from the
 * player; then it calms down and wanders again.
 *
 * Its trick: after the beam has been on it for a moment, it giggles and
 * vanishes. While invisible the beam can't find it (so capture progress
 * drains), and it flees faster. It reappears a moment later somewhere else,
 * and can't vanish again for SHY_VANISH_COOLDOWN seconds: that window is the
 * player's chance to catch it.
 */
export default class ShyGhost extends Ghost {
	/** Seconds left before it stops fleeing. */
	calmTimer = 0;

	/** Seconds the beam has stayed on it without a break. */
	litTime = 0;

	/** Seconds of beam it takes before it vanishes this time. */
	vanishDelay = randomBetween(SHY_VANISH_MIN_DELAY, SHY_VANISH_MAX_DELAY);

	/** Seconds left invisible; 0 when visible. */
	vanishTimer = 0;

	/** Seconds until it can vanish again. */
	vanishCooldown = 0;

	/** @returns {number} Row on the ghost sheet. */
	get spriteRow() {
		return GREEN_ROW;
	}

	/** @returns {boolean} Whether it's invisible right now. */
	get isVanished() {
		return this.vanishTimer > 0;
	}

	/** @returns {ParticleColour} Its wisps are green, like its sprite. */
	get captureColour() {
		return { r: 150, g: 255, b: 170 };
	}

	/** @returns {boolean} The beam can't find it while it's vanished. */
	get canBeLit() {
		return !this.isVanished;
	}

	/** @returns {number} Faster while invisible, to get away before it reappears. */
	get fleeSpeed() {
		return this.isVanished ? SHY_VANISHED_SPEED : super.fleeSpeed;
	}

	/**
	 * Runs the vanishing trick and the calm-down timer, then the normal ghost
	 * update (which calls chooseState()).
	 *
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	update(dt) {
		// Caught: it can't vanish (and giggle) while it fades away.
		if (this.isCaptured) {
			super.update(dt);
			return;
		}

		this.updateVanish(dt);

		// Still scared while lit or invisible; calms down after that.
		this.calmTimer =
			this.isLit || this.isVanished
				? SHY_CALM_TIME
				: Math.max(0, this.calmTimer - dt);

		super.update(dt);
	}

	/**
	 * Counts how long the beam has been on it, vanishes once that passes
	 * vanishDelay, and counts down the time invisible and the cooldown.
	 *
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	updateVanish(dt) {
		if (this.isVanished) {
			this.vanishTimer = Math.max(0, this.vanishTimer - dt);

			if (!this.isVanished) {
				this.vanishCooldown = SHY_VANISH_COOLDOWN;
			}
			return;
		}

		this.vanishCooldown = Math.max(0, this.vanishCooldown - dt);
		this.litTime = this.isLit ? this.litTime + dt : 0;

		if (this.litTime >= this.vanishDelay && this.vanishCooldown === 0) {
			this.vanish();
		}
	}

	/**
	 * Turns invisible with a giggle. The beam stops lighting it from the next
	 * frame, so it fades out like any ghost the beam has left.
	 *
	 * @returns {void}
	 */
	vanish() {
		this.vanishTimer = SHY_VANISH_TIME;
		this.litTime = 0;
		this.vanishDelay = randomBetween(
			SHY_VANISH_MIN_DELAY,
			SHY_VANISH_MAX_DELAY,
		);
		this.services.sounds.play(pickRandom(GHOST_LAUGH_SOUNDS));
	}

	/** @returns {GhostStateNames} Flee while scared, otherwise wander. */
	chooseState() {
		return this.calmTimer > 0 ? GhostStateName.Flee : GhostStateName.Wander;
	}
}
