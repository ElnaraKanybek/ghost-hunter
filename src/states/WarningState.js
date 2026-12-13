import Input from "@lib/Input.js";
import State from "@lib/State.js";
import {
	CANVAS_HEIGHT,
	CANVAS_WIDTH,
	WARNING_FADE_TIME,
	WARNING_HOLD_TIME,
} from "@src/config.js";
import { FontName, StateName } from "@src/enums.js";

/** Seconds before Enter or Space can skip, so a held key doesn't skip at once. */
const SKIP_DELAY = 0.3;

/**
 * The black screen between the title and the game that tells the player to
 * wear headphones and turn off the lights. It fades in, waits, fades out and
 * starts the game. Enter or Space skips it.
 *
 * @extends {State<unknown>}
 */
export default class WarningState extends State {
	/** Seconds since the screen opened. */
	time = 0;

	/**
	 * Stops the title music, so the warning plays in silence.
	 *
	 * @param {unknown} props Transition data (unused).
	 * @returns {void}
	 */
	enter(props) {
		super.enter(props);
		this.time = 0;
		this.game.music.stop();
	}

	/**
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	update(dt) {
		const { input, stateMachine } = this.game;
		this.time += dt;

		const isSkipped =
			this.time >= SKIP_DELAY &&
			(input.isKeyPressed(Input.KEYS.ENTER) ||
				input.isKeyPressed(Input.KEYS.SPACE));
		const isOver = this.time >= WARNING_FADE_TIME * 2 + WARNING_HOLD_TIME;

		if (isSkipped || isOver) {
			stateMachine.change(StateName.Play);
		}
	}

	/**
	 * @returns {number} How visible the text is, from 0 to 1: rising while it
	 * fades in, 1 while it holds, falling while it fades out.
	 */
	get opacity() {
		const fadeOutStart = WARNING_FADE_TIME + WARNING_HOLD_TIME;
		const fadingIn = this.time / WARNING_FADE_TIME;
		const fadingOut =
			(fadeOutStart + WARNING_FADE_TIME - this.time) / WARNING_FADE_TIME;

		return Math.max(0, Math.min(1, fadingIn, fadingOut));
	}

	/**
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @returns {void}
	 */
	render(context) {
		context.save();
		context.fillStyle = "black";
		context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

		context.globalAlpha = this.opacity;
		context.textAlign = "center";
		context.textBaseline = "middle";
		const middle = CANVAS_WIDTH / 2;

		this.renderHeadphones(context, middle, 110);

		context.fillStyle = "#ecebf2";
		context.font = `22px ${FontName.Menu}`;
		context.fillText("For the best experience,", middle, 170);
		context.fillText("play with headphones, in the dark.", middle, 198);

		context.fillStyle = "#4d4a57";
		context.font = `10px ${FontName.Menu}`;
		context.fillText("Enter to skip", middle, CANVAS_HEIGHT - 20);

		context.restore();
	}

	/**
	 * Draws a simple pair of headphones: a band over the top and an ear cup
	 * on each side.
	 *
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @param {number} x Middle of the headphones.
	 * @param {number} y Where the ear cups sit.
	 * @returns {void}
	 */
	renderHeadphones(context, x, y) {
		const radius = 22;

		context.strokeStyle = "#ecebf2";
		context.lineWidth = 3;
		context.beginPath();
		context.arc(x, y, radius, Math.PI, 0);
		context.stroke();

		context.fillStyle = "#ecebf2";
		for (const side of [-1, 1]) {
			context.beginPath();
			context.roundRect(x + side * radius - 6, y - 4, 12, 20, 4);
			context.fill();
		}
	}
}
