import {
	CANDLE_GLOW_RADIUS,
	DARKNESS_OPACITY,
	SELF_GLOW_RADIUS,
} from "@src/config.js";
import Flashlight from "./Flashlight.js";

/**
 * Covers the mansion in darkness, except where the flashlight shines and
 * around candles, which also add a warm orange tint.
 *
 * It draws on its own off-screen canvas, the size of the whole map: fill it
 * black, then draw the cone with globalCompositeOperation "destination-out",
 * which erases the black wherever the cone is drawn instead of painting over
 * it. Drawing that canvas over the map leaves the cone as a hole to see
 * through.
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/globalCompositeOperation
 */
export default class DarknessRenderer {
	/**
	 * @param {number} width Map width in pixels.
	 * @param {number} height Map height in pixels.
	 */
	constructor(width, height) {
		this.canvas = document.createElement("canvas");
		this.canvas.width = width;
		this.canvas.height = height;

		const context = this.canvas.getContext("2d");

		if (!context) {
			throw new Error("Could not create the darkness canvas.");
		}

		this.context = context;
	}

	/**
	 * Draws the darkness over the map. Call it with the camera applied, so
	 * map pixels and darkness pixels line up.
	 *
	 * @param {CanvasRenderingContext2D} context The game's rendering context.
	 * @param {Flashlight} flashlight Flashlight whose cone is cut out.
	 * @param {Point[]} lights Candle flames that glow through the darkness.
	 * @param {Glow[]} [glows=[]] Coloured lights, like the ghost maid's red glow.
	 * @returns {void}
	 */
	render(context, flashlight, lights, glows = []) {
		const darkness = this.context;
		const { origin, polygon, range, intensity } = flashlight;
		const seconds = performance.now() / 1000;

		darkness.globalCompositeOperation = "source-over";
		// Start each frame from a clear canvas, or the darkness from earlier
		// frames piles up until it's fully black.
		darkness.clearRect(0, 0, this.canvas.width, this.canvas.height);
		// Not fully black, so the room stays faintly visible outside the beam.
		darkness.fillStyle = `rgba(0, 0, 0, ${DARKNESS_OPACITY})`;
		darkness.fillRect(0, 0, this.canvas.width, this.canvas.height);

		darkness.globalCompositeOperation = "destination-out";

		// The erasing colour's alpha is how much black is removed, so a
		// gradient from opaque to transparent makes the beam fade with distance.
		const beam = darkness.createRadialGradient(
			origin.x,
			origin.y,
			0,
			origin.x,
			origin.y,
			range,
		);
		beam.addColorStop(0, `rgba(0, 0, 0, ${intensity})`);
		beam.addColorStop(0.7, `rgba(0, 0, 0, ${0.85 * intensity})`);
		beam.addColorStop(1, "rgba(0, 0, 0, 0)");
		darkness.fillStyle = beam;
		fillPolygon(darkness, polygon);

		// A faint glow around the player, so they can always see themselves.
		eraseCircle(darkness, origin, SELF_GLOW_RADIUS, 0.6);

		// Each candle erases a soft circle. Its size wobbles a little, at a
		// different pace per candle, so the flames look alive.
		lights.forEach((light, index) => {
			const radius =
				CANDLE_GLOW_RADIUS * (1 + 0.08 * Math.sin(seconds * 6 + index * 1.7));
			eraseCircle(darkness, light, radius, 0.7);
		});

		// Coloured glows light up their surroundings a little, like the player's.
		for (const glow of glows) {
			eraseCircle(darkness, glow, glow.radius, 0.45);
		}

		darkness.globalCompositeOperation = "source-over";
		context.drawImage(this.canvas, 0, 0);

		// Erasing darkness only shows the room's real colours, so the candles
		// also add a faint orange light on top with "lighter" (colours add up).
		context.save();
		context.globalCompositeOperation = "lighter";
		for (const light of lights) {
			const warmth = context.createRadialGradient(
				light.x,
				light.y,
				0,
				light.x,
				light.y,
				CANDLE_GLOW_RADIUS,
			);
			warmth.addColorStop(0, "rgba(255, 150, 60, 0.18)");
			warmth.addColorStop(1, "rgba(255, 150, 60, 0)");
			context.fillStyle = warmth;
			context.fillRect(
				light.x - CANDLE_GLOW_RADIUS,
				light.y - CANDLE_GLOW_RADIUS,
				CANDLE_GLOW_RADIUS * 2,
				CANDLE_GLOW_RADIUS * 2,
			);
		}

		// ...and tint it in their own colour, stronger than a candle.
		for (const glow of glows) {
			const tint = context.createRadialGradient(
				glow.x,
				glow.y,
				0,
				glow.x,
				glow.y,
				glow.radius,
			);
			tint.addColorStop(0, `rgba(${glow.color}, 0.4)`);
			tint.addColorStop(1, `rgba(${glow.color}, 0)`);
			context.fillStyle = tint;
			context.fillRect(
				glow.x - glow.radius,
				glow.y - glow.radius,
				glow.radius * 2,
				glow.radius * 2,
			);
		}
		context.restore();
	}
}

/**
 * Erases a soft circle from the darkness: strongest in the middle, fading
 * to nothing at the edge. Call it while the context is in "destination-out".
 *
 * @param {CanvasRenderingContext2D} context Darkness context.
 * @param {Point} center Middle of the circle.
 * @param {number} radius Radius in pixels.
 * @param {number} strength How much darkness the middle loses, from 0 to 1.
 * @returns {void}
 */
function eraseCircle(context, center, radius, strength) {
	const glow = context.createRadialGradient(
		center.x,
		center.y,
		0,
		center.x,
		center.y,
		radius,
	);
	glow.addColorStop(0, `rgba(0, 0, 0, ${strength})`);
	glow.addColorStop(1, "rgba(0, 0, 0, 0)");
	context.fillStyle = glow;
	context.fillRect(
		center.x - radius,
		center.y - radius,
		radius * 2,
		radius * 2,
	);
}

/**
 * Fills a closed shape through a list of points.
 *
 * @param {CanvasRenderingContext2D} context Context to draw on.
 * @param {Point[]} points Corners, in order.
 * @returns {void}
 */
function fillPolygon(context, points) {
	if (points.length < 3) {
		return;
	}

	context.beginPath();
	context.moveTo(points[0].x, points[0].y);
	for (const point of points.slice(1)) {
		context.lineTo(point.x, point.y);
	}
	context.closePath();
	context.fill();
}
