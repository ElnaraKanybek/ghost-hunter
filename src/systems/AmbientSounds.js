import { AMBIENT_SOUNDS } from "@src/assets.js";
import { AMBIENT_MAX_GAP, AMBIENT_MIN_GAP } from "@src/config.js";
import { pickRandom, randomBetween } from "@src/random.js";

/**
 * Makes the mansion creak and its doors open and close in the distance,
 * every few seconds at random. PlayState owns it, so it is quiet on the
 * title and end screens.
 */
export default class AmbientSounds {
	/**
	 * @param {GameServices} services Game services.
	 */
	constructor(services) {
		this.sounds = services.sounds;
		this.timer = randomBetween(AMBIENT_MIN_GAP, AMBIENT_MAX_GAP);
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
	}
}
