import { CANVAS_HEIGHT, CANVAS_WIDTH } from "@src/config.js";
import { FontName } from "@src/enums.js";

/** A heart drawn from pixels: # is filled, anything else is empty. */
const HEART_PIXELS = [
	".##.##.",
	"#######",
	"#######",
	".#####.",
	"..###..",
	"...#...",
];

/** Size of one heart pixel, in screen pixels. */
const HEART_SCALE = 2;

const CAPTURE_BAR_WIDTH = 160;
const CAPTURE_BAR_HEIGHT = 10;

/**
 * What the HUD shows each frame.
 *
 * @typedef {object} HudData
 * @property {number} health Hearts left.
 * @property {number} maxHealth Hearts at full health.
 * @property {number} captured Ghosts captured so far.
 * @property {number} total Ghosts in the mansion at the start.
 * @property {number} captureFraction Progress of the closest capture, from 0 to 1.
 */

/**
 * The on-screen interface from my wireframe: health top-left, the ghost
 * counter top-right and the capture bar bottom-centre.
 * Drawn in screen space, on top of the darkness, so it's always readable.
 */
export default class Hud {
	/**
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @param {HudData} data What to show.
	 * @returns {void}
	 */
	render(context, data) {
		context.save();
		context.font = `8px ${FontName.Hud}`;
		context.textBaseline = "middle";

		this.renderHealth(context, data);
		this.renderCounter(context, data);
		this.renderCaptureBar(context, data.captureFraction);

		context.restore();
	}

	/**
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @param {HudData} data What to show.
	 * @returns {void}
	 */
	renderHealth(context, { health, maxHealth }) {
		context.textAlign = "left";
		context.fillStyle = "white";
		context.fillText("HP:", 10, 16);

		for (let i = 0; i < maxHealth; i++) {
			drawHeart(context, 42 + i * 18, 10, i < health ? "#d6332b" : "#3a3a3a");
		}
	}

	/**
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @param {HudData} data What to show.
	 * @returns {void}
	 */
	renderCounter(context, { captured, total }) {
		context.textAlign = "right";
		context.fillStyle = "white";
		context.fillText(`Ghosts: ${captured} / ${total}`, CANVAS_WIDTH - 10, 16);
	}

	/**
	 * The bar is always shown, empty when nothing is being captured, so a new
	 * player sees it and works out what it is for.
	 *
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @param {number} fraction How full the bar is, from 0 to 1.
	 * @returns {void}
	 */
	renderCaptureBar(context, fraction) {
		const x = (CANVAS_WIDTH - CAPTURE_BAR_WIDTH) / 2 + 36;
		const y = CANVAS_HEIGHT - 24;

		context.textAlign = "right";
		context.fillStyle = "white";
		context.fillText("Capture:", x - 8, y + CAPTURE_BAR_HEIGHT / 2);

		context.fillStyle = "rgba(0, 0, 0, 0.6)";
		context.beginPath();
		context.roundRect(x, y, CAPTURE_BAR_WIDTH, CAPTURE_BAR_HEIGHT, 4);
		context.fill();

		if (fraction > 0) {
			context.fillStyle = "white";
			context.beginPath();
			context.roundRect(
				x,
				y,
				CAPTURE_BAR_WIDTH * fraction,
				CAPTURE_BAR_HEIGHT,
				4,
			);
			context.fill();
		}

		context.strokeStyle = "white";
		context.lineWidth = 1.5;
		context.beginPath();
		context.roundRect(x, y, CAPTURE_BAR_WIDTH, CAPTURE_BAR_HEIGHT, 4);
		context.stroke();
	}
}

/**
 * Draws one heart from HEART_PIXELS.
 *
 * @param {CanvasRenderingContext2D} context Rendering context.
 * @param {number} x Left edge.
 * @param {number} y Top edge.
 * @param {string} colour Fill colour.
 * @returns {void}
 */
function drawHeart(context, x, y, colour) {
	context.fillStyle = colour;

	HEART_PIXELS.forEach((line, row) => {
		[...line].forEach((pixel, col) => {
			if (pixel === "#") {
				context.fillRect(
					x + col * HEART_SCALE,
					y + row * HEART_SCALE,
					HEART_SCALE,
					HEART_SCALE,
				);
			}
		});
	});
}
