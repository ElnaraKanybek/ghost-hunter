import { AMBIENT_SOUNDS, GHOST_MOAN_SOUNDS } from "@src/assets.js";
import {
	AMBIENT_MAX_GAP,
	AMBIENT_MIN_GAP,
	MOAN_MAX_GAP,
	MOAN_MIN_GAP,
} from "@src/config.js";
import { pickRandom, randomBetween } from "@src/random.js";

/**
 * Makes the mansion creak, its doors open and close, and ghosts moan in the
 * distance, every few seconds at random. Creaks and moans have their own
 * timers, so they can overlap. PlayState owns it, so it is quiet on the
 * title and end screens.
 */
export default class AmbientSounds {
	/**
	 * @param {GameServices} services Game services.
	 */
	constructor(services) {
		this.sounds = services.sounds;
		this.timer = randomBetween(AMBIENT_MIN_GAP, AMBIENT_MAX_GAP);
		this.moanTimer = randomBetween(MOAN_MIN_GAP / 2, MOAN_MAX_GAP / 2);
	}

	/**
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	update(dt) {
		this.timer -= dt;

		if (this.timer <= 0) {
			this.sounds.play(pickRandom(AMBIENT_SOUNDS));
			this.timer = randomBetween(AMBIENT_MIN_GAP, AMBIENT_MAX_GAP);
		}

		this.moanTimer -= dt;

		if (this.moanTimer <= 0) {
			this.sounds.play(pickRandom(GHOST_MOAN_SOUNDS));
			this.moanTimer = randomBetween(MOAN_MIN_GAP, MOAN_MAX_GAP);
		}
	}
}
