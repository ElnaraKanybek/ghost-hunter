import Input from "@lib/Input.js";
import State from "@lib/State.js";
import { CANVAS_HEIGHT, CANVAS_WIDTH } from "@src/config.js";
import { FontName, ImageName, SoundName, StateName } from "@src/enums.js";
import { isMouseOver, showPointer } from "@src/ui/mouse.js";

/** Each page: its picture and the lines written under it. */
const PAGES = [
	{
		image: ImageName.InstructionsMove,
		lines: ["Move with W A S D.", "Your flashlight points the way you walk."],
	},
	{
		image: ImageName.InstructionsFind,
		lines: [
			"The mansion is pitch black. Ghosts are hidden",
			"until your beam lands on them.",
		],
	},
	{
		image: ImageName.InstructionsCapture,
		lines: [
			"Hold the beam on a ghost for 4 seconds to capture it.",
			"White ghosts just drift around. Capture every ghost to escape.",
		],
	},
	{
		image: ImageName.InstructionsShy,
		lines: [
			"Green ghosts are shy: they flee your beam, and",
			"they can turn invisible to slip away.",
		],
	},
	{
		image: ImageName.InstructionsDanger,
		lines: [
			"The red maid hunts you and dodges your beam. A ghost",
			"that touches you takes a heart. Lose all 3 and it's over.",
		],
	},
];

// Layout: the picture across the top, its lines under it, arrows beside it.
const IMAGE_WIDTH = 480;
const IMAGE_HEIGHT = 270;
const IMAGE_X = (CANVAS_WIDTH - IMAGE_WIDTH) / 2;
const IMAGE_Y = 12;
const TEXT_Y = IMAGE_Y + IMAGE_HEIGHT + 20;
const LINE_HEIGHT = 18;
const ARROW_SIZE = 12;

/** The clickable areas around the left and right arrows. */
const LEFT_ARROW_AREA = {
	x: IMAGE_X - 44,
	y: IMAGE_Y + IMAGE_HEIGHT / 2 - 30,
	width: 44,
	height: 60,
};
const RIGHT_ARROW_AREA = { ...LEFT_ARROW_AREA, x: IMAGE_X + IMAGE_WIDTH };

/** The clickable close button in the top-right corner, and the X's size. */
const CLOSE_AREA = { x: CANVAS_WIDTH - 36, y: 8, width: 28, height: 28 };
const CLOSE_SIZE = 8;

/**
 * Teaches the controls, the goal and the ghost types over pictured pages.
 * Clicking an arrow turns the page too, and the X in the corner (or Escape)
 * closes the instructions. Left and right
 * (or a and d) turn the page, and Escape returns to the title. The title
 * music keeps playing, since nothing here changes it.
 *
 * @extends {State<unknown>}
 */
export default class InstructionsState extends State {
	/** Index of the page being shown. */
	page = 0;

	/**
	 * Opens on the first page.
	 *
	 * @param {unknown} props Transition data (unused).
	 * @returns {void}
	 */
	enter(props) {
		super.enter(props);
		this.page = 0;
		// Drop a click from an earlier screen, so it can't turn a page here.
		this.game.input.isMouseButtonPressed(Input.MOUSE.LEFT);
	}

	/**
	 * Puts the normal cursor back for the next screen.
	 *
	 * @returns {void}
	 */
	exit() {
		showPointer(this.game.canvas, false);
		super.exit();
	}

	/**
	 * @param {number} _dt Elapsed seconds.
	 * @returns {void}
	 */
	update(_dt) {
		const { input, sounds, stateMachine } = this.game;

		// Only an arrow with a page behind it is clickable.
		const isOverLeft = this.page > 0 && isMouseOver(input, LEFT_ARROW_AREA);
		const isOverRight =
			this.page < PAGES.length - 1 && isMouseOver(input, RIGHT_ARROW_AREA);
		const isOverClose = isMouseOver(input, CLOSE_AREA);
		showPointer(this.game.canvas, isOverLeft || isOverRight || isOverClose);
		const isClicked = input.isMouseButtonPressed(Input.MOUSE.LEFT);

		if (
			input.isKeyPressed(Input.KEYS.ARROW_LEFT) ||
			input.isKeyPressed(Input.KEYS.A) ||
			(isClicked && isOverLeft)
		) {
			this.turnPage(-1);
		} else if (
			input.isKeyPressed(Input.KEYS.ARROW_RIGHT) ||
			input.isKeyPressed(Input.KEYS.D) ||
			(isClicked && isOverRight)
		) {
			this.turnPage(1);
		}

		if (input.isKeyPressed(Input.KEYS.ESCAPE) || (isClicked && isOverClose)) {
			sounds.play(SoundName.MenuSelect);
			stateMachine.change(StateName.TitleScreen);
		}
	}

	/**
	 * Moves to the previous or next page. The first and last pages are the
	 * ends: turning past them does nothing.
	 *
	 * @param {number} step -1 for back, 1 for forward.
	 * @returns {void}
	 */
	turnPage(step) {
		const next = this.page + step;

		if (next < 0 || next >= PAGES.length) {
			return;
		}

		this.page = next;
		this.game.sounds.play(SoundName.MenuMove);
	}

	/**
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @returns {void}
	 */
	render(context) {
		const page = PAGES[this.page];

		context.save();
		context.fillStyle = "black";
		context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

		// The pictures are large paintings, so they're scaled down smoothly.
		// Pixel-art mode turns smoothing off.
		context.imageSmoothingEnabled = true;
		this.game.images
			.get(page.image)
			.render(context, IMAGE_X, IMAGE_Y, IMAGE_WIDTH, IMAGE_HEIGHT);

		context.strokeStyle = "#4d4a57";
		context.lineWidth = 1;
		context.strokeRect(IMAGE_X, IMAGE_Y, IMAGE_WIDTH, IMAGE_HEIGHT);

		const middleY = IMAGE_Y + IMAGE_HEIGHT / 2;
		this.renderArrow(context, IMAGE_X - 22, middleY, -1, this.page > 0);
		this.renderArrow(
			context,
			IMAGE_X + IMAGE_WIDTH + 22,
			middleY,
			1,
			this.page < PAGES.length - 1,
		);

		context.textAlign = "center";
		context.textBaseline = "middle";
		context.fillStyle = "#ecebf2";
		context.font = `14px ${FontName.Menu}`;
		page.lines.forEach((line, index) => {
			context.fillText(line, CANVAS_WIDTH / 2, TEXT_Y + index * LINE_HEIGHT);
		});

		context.fillStyle = "#8a8796";
		context.font = `10px ${FontName.Menu}`;
		context.fillText(
			`${this.page + 1} / ${PAGES.length}`,
			CANVAS_WIDTH / 2,
			CANVAS_HEIGHT - 12,
		);

		this.renderCloseButton(context);
		context.restore();
	}

	/**
	 * Draws the X in the top-right corner, brighter while the mouse is on it.
	 *
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @returns {void}
	 */
	renderCloseButton(context) {
		const x = CLOSE_AREA.x + CLOSE_AREA.width / 2;
		const y = CLOSE_AREA.y + CLOSE_AREA.height / 2;
		const isHovered = isMouseOver(this.game.input, CLOSE_AREA);

		context.strokeStyle = isHovered ? "#ffffff" : "#8a8796";
		context.lineWidth = 2;
		context.beginPath();
		context.moveTo(x - CLOSE_SIZE, y - CLOSE_SIZE);
		context.lineTo(x + CLOSE_SIZE, y + CLOSE_SIZE);
		context.moveTo(x + CLOSE_SIZE, y - CLOSE_SIZE);
		context.lineTo(x - CLOSE_SIZE, y + CLOSE_SIZE);
		context.stroke();
	}

	/**
	 * Draws a triangle pointing left or right, bright when there's a page
	 * that way and faint when there isn't.
	 *
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @param {number} x Middle of the arrow.
	 * @param {number} y Middle of the arrow.
	 * @param {number} direction -1 for left, 1 for right.
	 * @param {boolean} isActive Whether there's a page that way.
	 * @returns {void}
	 */
	renderArrow(context, x, y, direction, isActive) {
		const tip = x + direction * (ARROW_SIZE / 2);
		const back = x - direction * (ARROW_SIZE / 2);

		context.fillStyle = isActive ? "#ecebf2" : "#2e2c35";
		context.beginPath();
		context.moveTo(tip, y);
		context.lineTo(back, y - ARROW_SIZE);
		context.lineTo(back, y + ARROW_SIZE);
		context.closePath();
		context.fill();
	}
}
