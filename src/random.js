/**
 * @param {number} min Smallest value.
 * @param {number} max Largest value.
 * @returns {number} A random number between min and max.
 */
export function randomBetween(min, max) {
	return min + Math.random() * (max - min);
}

/**
 * @template T
 * @param {readonly T[]} items Items to choose from.
 * @returns {T} One item, chosen at random.
 */
export function pickRandom(items) {
	return items[Math.floor(Math.random() * items.length)];
}
