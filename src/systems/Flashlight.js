import {
	FLASHLIGHT_HALF_WIDTH,
	FLASHLIGHT_RANGE,
	FLASHLIGHT_RAY_COUNT,
	FLASHLIGHT_RAY_STEP,
	FLASHLIGHT_TURN_SPEED,
	FLICKER_DURATION,
	FLICKER_MAX_GAP,
	FLICKER_MIN_GAP,
	WALL_GLOW_DEPTH,
} from "@src/config.js";
import { SoundName } from "@src/enums.js";
import { randomBetween } from "@src/random.js";
import TileMap from "./TileMap.js";

/**
 * The player's flashlight. Each frame it turns toward the way the player is
 * facing and rebuilds `polygon`, the lit area, which the darkness overlay
 * cuts out. Every few seconds the bulb flickers.
 *
 * The cone stops at walls using the ray-casting idea from Red Blob Games:
 * cast rays across the cone, stop each one at the first wall, and join the
 * stopping points into a polygon.
 *
 * @see https://www.redblobgames.com/articles/visibility/
 */
export default class Flashlight {
	/** @type {Point[]} The lit area: the origin, then the end of each ray, in order. */
	polygon = [];

	/** Beam brightness from 0 to 1. It drops at random during a flicker. */
	intensity = 1;

	/** Seconds left in the current flicker; 0 means not flickering. */
	flickerTimer = 0;

	/**
	 * @param {Player} player Player holding the flashlight.
	 * @param {GameServices} services Game services, for the flicker sound.
	 */
	constructor(player, services) {
		this.angle = player.aimAngle;
		this.origin = player.center;
		this.range = FLASHLIGHT_RANGE;
		this.sounds = services.sounds;
		this.nextFlicker = randomBetween(FLICKER_MIN_GAP, FLICKER_MAX_GAP);
	}

	/**
	 * @param {number} dt Elapsed seconds.
	 * @param {Player} player Player holding the flashlight.
	 * @param {TileMap} map Walls that stop the beam.
	 * @returns {void}
	 */
	update(dt, player, map) {
		this.origin = player.center;
		this.angle = turnToward(
			this.angle,
			player.aimAngle,
			FLASHLIGHT_TURN_SPEED * dt,
		);
		this.polygon = this.buildPolygon(map);
		this.updateFlicker(dt);
	}

	/**
	 * Every few seconds the bulb stutters: for FLICKER_DURATION the
	 * brightness jumps around every frame, then goes back to full. It only
	 * changes how bright the beam looks, never what it can light up.
	 *
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	updateFlicker(dt) {
		if (this.flickerTimer > 0) {
			this.flickerTimer -= dt;
			this.intensity = this.flickerTimer > 0 ? randomBetween(0.25, 0.8) : 1;
			return;
		}

		this.nextFlicker -= dt;

		if (this.nextFlicker <= 0) {
			this.flickerTimer = FLICKER_DURATION;
			this.nextFlicker = randomBetween(FLICKER_MIN_GAP, FLICKER_MAX_GAP);
			this.sounds.play(SoundName.FlashlightFlicker);
		}
	}

	/**
	 * Returns whether a point is lit. The polygon already stops at walls, so
	 * a ghost behind a wall is never lit, with no extra line-of-sight check.
	 *
	 * @param {Point} point Point to test, like a ghost's centre.
	 * @returns {boolean} Whether the beam covers it.
	 */
	isLit(point) {
		return isPointInPolygon(point, this.polygon);
	}

	/**
	 * Fans rays across the cone and joins where they stop into a shape.
	 *
	 * @param {TileMap} map Walls that stop the rays.
	 * @returns {Point[]} The lit area.
	 */
	buildPolygon(map) {
		const points = [this.origin];

		for (let i = 0; i <= FLASHLIGHT_RAY_COUNT; i++) {
			const rayAngle =
				this.angle -
				FLASHLIGHT_HALF_WIDTH +
				(2 * FLASHLIGHT_HALF_WIDTH * i) / FLASHLIGHT_RAY_COUNT;

			points.push(this.castRay(rayAngle, map));
		}

		return points;
	}

	/**
	 * Walks a ray out from the origin a few pixels at a time until it enters
	 * a wall or reaches the beam's range. Furniture doesn't stop it.
	 *
	 * @param {number} rayAngle Direction of the ray, in radians.
	 * @param {TileMap} map Walls that stop the ray.
	 * @returns {Point} Where the ray stops.
	 */
	castRay(rayAngle, map) {
		const directionX = Math.cos(rayAngle);
		const directionY = Math.sin(rayAngle);
		let distance = 0;

		while (distance < this.range) {
			const x = this.origin.x + directionX * distance;
			const y = this.origin.y + directionY * distance;

			if (map.blocksLight(x, y)) {
				distance += WALL_GLOW_DEPTH;
				break;
			}

			distance += FLASHLIGHT_RAY_STEP;
		}

		distance = Math.min(distance, this.range);

		return {
			x: this.origin.x + directionX * distance,
			y: this.origin.y + directionY * distance,
		};
	}
}

/**
 * Returns whether a point is inside a polygon, using the even-odd rule: draw
 * a line from the point out to the right and count how many edges it
 * crosses. An odd count means the point is inside.
 *
 * @param {Point} point Point to test.
 * @param {Point[]} polygon Corners, in order.
 * @returns {boolean} Whether the point is inside.
 */
function isPointInPolygon(point, polygon) {
	let isInside = false;

	for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
		const a = polygon[i];
		const b = polygon[j];

		// Does edge a-b cross the point's height, and is the crossing to its right?
		const crossesHeight = a.y > point.y !== b.y > point.y;

		if (
			crossesHeight &&
			point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x
		) {
			isInside = !isInside;
		}
	}

	return isInside;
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
