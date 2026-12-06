import { CAMERA_ZOOM, CANVAS_HEIGHT, CANVAS_WIDTH } from "@src/config.js";

/**
 * Shows a zoomed-in part of the map, centred on a point (the player), and
 * stops at the map's edges so nothing outside the mansion is ever shown.
 */
export default class Camera {
	/** Left edge of the view, in world pixels. */
	x = 0;

	/** Top edge of the view, in world pixels. */
	y = 0;

	/**
	 * @param {number} worldWidth Map width in pixels.
	 * @param {number} worldHeight Map height in pixels.
	 */
	constructor(worldWidth, worldHeight) {
		this.worldWidth = worldWidth;
		this.worldHeight = worldHeight;

		// How much of the world fits on screen once zoomed in.
		this.viewWidth = CANVAS_WIDTH / CAMERA_ZOOM;
		this.viewHeight = CANVAS_HEIGHT / CAMERA_ZOOM;
	}

	/**
	 * Centres the view on a point, clamped so it never shows past the map.
	 *
	 * @param {Point} target Point to centre on, in world pixels.
	 * @returns {void}
	 */
	follow(target) {
		this.x = clamp(
			target.x - this.viewWidth / 2,
			0,
			this.worldWidth - this.viewWidth,
		);
		this.y = clamp(
			target.y - this.viewHeight / 2,
			0,
			this.worldHeight - this.viewHeight,
		);
	}

	/**
	 * Zooms and moves the canvas so world pixels draw in the right place.
	 * Call it inside context.save() and context.restore().
	 *
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @returns {void}
	 */
	apply(context) {
		context.scale(CAMERA_ZOOM, CAMERA_ZOOM);
		// Whole pixels only, or pixel art shimmers while the camera moves.
		context.translate(-Math.round(this.x), -Math.round(this.y));
	}

	/**
	 * The part of the world on screen, in world pixels.
	 *
	 * @returns {CollisionRectangle} Visible rectangle.
	 */
	get visibleArea() {
		return {
			x: this.x,
			y: this.y,
			width: this.viewWidth,
			height: this.viewHeight,
		};
	}
}

/**
 * @param {number} value Number to limit.
 * @param {number} min Smallest allowed value.
 * @param {number} max Largest allowed value.
 * @returns {number} value, kept between min and max.
 */
function clamp(value, min, max) {
	return Math.min(Math.max(value, min), max);
}
