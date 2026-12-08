import { CANVAS_WIDTH } from "@src/config.js";

/**
 * Draws the dark, glowing, framed box from the title screen mockup behind a
 * highlighted button, centred across the canvas.
 *
 * @param {CanvasRenderingContext2D} context Rendering context.
 * @param {number} centerY Vertical middle of the button's text.
 * @param {number} width Box width.
 * @param {number} height Box height.
 * @returns {void}
 */
export default function drawButtonFrame(context, centerY, width, height) {
	const x = (CANVAS_WIDTH - width) / 2;
	const y = centerY - height / 2;

	context.save();
	context.fillStyle = "rgba(8, 6, 14, 0.9)";
	context.fillRect(x, y, width, height);

	context.shadowColor = "rgba(255, 255, 255, 0.9)";
	context.shadowBlur = 6;
	context.strokeStyle = "#ecebf2";
	context.lineWidth = 2;
	context.strokeRect(x, y, width, height);

	// A small notch on each corner, like the frame in the mockup.
	context.shadowBlur = 0;
	context.fillStyle = "#ecebf2";
	for (const cornerX of [x - 2, x + width - 2]) {
		for (const cornerY of [y - 2, y + height - 2]) {
			context.fillRect(cornerX, cornerY, 4, 4);
		}
	}
	context.restore();
}
