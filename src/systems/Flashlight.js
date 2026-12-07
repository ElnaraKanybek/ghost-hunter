import {
	FLASHLIGHT_HALF_WIDTH,
	FLASHLIGHT_RANGE,
	FLASHLIGHT_RAY_COUNT,
	FLASHLIGHT_TURN_SPEED,
} from "@src/config.js";

/**
 * The player's flashlight. Each frame it turns toward the way the player is
 * facing and rebuilds `polygon`, the lit area, which the darkness overlay
 * cuts out.
 */
export default class Flashlight {
	/** @type {Point[]} The lit area: the origin, then the end of each ray, in order. */
	polygon = [];

	/**
	 * @param {Player} player Player holding the flashlight.
	 */
	constructor(player) {
		this.angle = player.aimAngle;
		this.origin = player.center;
		this.range = FLASHLIGHT_RANGE;
	}

	/**
	 * @param {number} dt Elapsed seconds.
	 * @param {Player} player Player holding the flashlight.
	 * @returns {void}
	 */
	update(dt, player) {
		this.origin = player.center;
		this.angle = turnToward(
			this.angle,
			player.aimAngle,
			FLASHLIGHT_TURN_SPEED * dt,
		);
		this.polygon = this.buildPolygon();
	}

	/**
	 * Fans rays across the cone and joins their ends into a shape.
	 *
	 * @returns {Point[]} The lit area.
	 */
	buildPolygon() {
		const points = [this.origin];

		for (let i = 0; i <= FLASHLIGHT_RAY_COUNT; i++) {
			const rayAngle =
				this.angle -
				FLASHLIGHT_HALF_WIDTH +
				(2 * FLASHLIGHT_HALF_WIDTH * i) / FLASHLIGHT_RAY_COUNT;

			points.push({
				x: this.origin.x + Math.cos(rayAngle) * this.range,
				y: this.origin.y + Math.sin(rayAngle) * this.range,
			});
		}

		return points;
	}
}

/**
 * Turns an angle toward a target by at most maxStep radians, going the short
 * way around the circle.
 *
 * @param {number} current Angle now, in radians.
 * @param {number} target Angle to reach, in radians.
 * @param {number} maxStep Largest turn allowed this frame.
 * @returns {number} The new angle.
 */
function turnToward(current, target, maxStep) {
	// atan2 of the difference gives the signed short-way turn, between -PI and PI.
	const difference = Math.atan2(
		Math.sin(target - current),
		Math.cos(target - current),
	);

	if (Math.abs(difference) <= maxStep) {
		return target;
	}

	return current + Math.sign(difference) * maxStep;
}
