import Input from "@lib/Input.js";
import State from "@lib/State.js";
import { CANVAS_HEIGHT, CANVAS_WIDTH } from "@src/config.js";
import { FontName, SoundName, StateName } from "@src/enums.js";

/** Each line of the controls and goal, top to bottom. */
const LINES = [
	"W A S D   move",
	"Your flashlight points the way you walk.",
	"",
	"The mansion is dark. Ghosts are invisible",
	"unless your beam is on them.",
	"",
	"Hold the beam on a ghost for 4 seconds",
	"to capture it.",
	"",
	"A ghost that touches you takes a heart.",
	"Capture every ghost to win.",
];

/**
 * Teaches the controls and the goal. Escape returns to the title.
 *
 * @extends {State<unknown>}
 */
export default class InstructionsState extends State {
	/**
	 * @param {number} _dt Elapsed seconds.
	 * @returns {void}
	 */
	update(_dt) {
		const { input, sounds, stateMachine } = this.game;

		if (input.isKeyPressed(Input.KEYS.ESCAPE)) {
			sounds.play(SoundName.MenuSelect);
			stateMachine.change(StateName.TitleScreen);
		}
	}

	/**
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @returns {void}
	 */
	render(context) {
		context.save();
		context.fillStyle = "black";
		context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
		context.textAlign = "center";

		context.fillStyle = "#c8e6c0";
		context.font = `40px ${FontName.Title}`;
		context.fillText("How to Play", CANVAS_WIDTH / 2, 56);

		context.fillStyle = "white";
		context.font = `10px ${FontName.Hud}`;
		LINES.forEach((line, index) => {
			context.fillText(line, CANVAS_WIDTH / 2, 100 + index * 18);
		});

		context.fillStyle = "#f5e663";
		context.font = `8px ${FontName.Hud}`;
		context.fillText(
			"Press Escape to go back",
			CANVAS_WIDTH / 2,
			CANVAS_HEIGHT - 24,
		);
		context.restore();
	}
}
