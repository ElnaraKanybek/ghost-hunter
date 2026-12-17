import Canvas from "@lib/Canvas.js";
import Input from "@lib/Input.js";

/**
 * Whether the mouse is over a rectangle on the canvas, in the game's own
 * 640 x 360 coordinates.
 *
 * @param {Input} input Game input.
 * @param {{ x: number; y: number; width: number; height: number }} area Rectangle to test.
 * @returns {boolean} Whether the mouse is inside it.
 */
export function isMouseOver(input, area) {
	const { x, y } = input.getMousePosition();

	return (
		x >= area.x &&
		x < area.x + area.width &&
		y >= area.y &&
		y < area.y + area.height
	);
}

/**
 * Shows the hand cursor over something clickable, and the normal arrow
 * everywhere else.
 *
 * @param {Canvas} canvas Game canvas.
 * @param {boolean} isClickable Whether the mouse is over something clickable.
 * @returns {void}
 */
export function showPointer(canvas, isClickable) {
	canvas.element.style.cursor = isClickable ? "pointer" : "default";
}
