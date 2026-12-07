import { DARKNESS_OPACITY, SELF_GLOW_RADIUS } from "@src/config.js";
import Flashlight from "./Flashlight.js";

/**
 * Covers the mansion in black, except where the flashlight shines.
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
	 * @returns {void}
	 */
	render(context, flashlight) {
		const darkness = this.context;
		const { origin, polygon, range } = flashlight;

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
		beam.addColorStop(0, "rgba(0, 0, 0, 1)");
		beam.addColorStop(0.7, "rgba(0, 0, 0, 0.85)");
		beam.addColorStop(1, "rgba(0, 0, 0, 0)");
		darkness.fillStyle = beam;
		fillPolygon(darkness, polygon);

		// A faint glow around the player, so they can always see themselves.
		const glow = darkness.createRadialGradient(
			origin.x,
			origin.y,
			0,
			origin.x,
			origin.y,
			SELF_GLOW_RADIUS,
		);
		glow.addColorStop(0, "rgba(0, 0, 0, 0.6)");
		glow.addColorStop(1, "rgba(0, 0, 0, 0)");
		darkness.fillStyle = glow;
		darkness.fillRect(
			origin.x - SELF_GLOW_RADIUS,
			origin.y - SELF_GLOW_RADIUS,
			SELF_GLOW_RADIUS * 2,
			SELF_GLOW_RADIUS * 2,
		);

		darkness.globalCompositeOperation = "source-over";
		context.drawImage(this.canvas, 0, 0);
	}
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
