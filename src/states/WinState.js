import Input from "@lib/Input.js";
import State from "@lib/State.js";
import { CANVAS_HEIGHT, CANVAS_WIDTH } from "@src/config.js";
import { FontName, SoundName, StateName } from "@src/enums.js";

/**
 * Shown when every ghost has been captured. Enter returns to the title.
 *
 * @extends {State<unknown>}
 */
export default class WinState extends State {
	/**
	 * @param {unknown} props Transition data (unused).
	 * @returns {void}
	 */
	enter(props) {
		super.enter(props);
		this.game.music.stop();
	}

	/**
	 * @param {number} _dt Elapsed seconds.
	 * @returns {void}
	 */
	update(_dt) {
		const { input, sounds, stateMachine } = this.game;

		if (input.isKeyPressed(Input.KEYS.ENTER)) {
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
		context.font = `56px ${FontName.Title}`;
		context.fillText(
			"The mansion is quiet",
			CANVAS_WIDTH / 2,
			CANVAS_HEIGHT / 2,
		);
		context.fillStyle = "#f5e663";
		context.font = `8px ${FontName.Hud}`;
		context.fillText(
			"Press Enter to return to the title",
			CANVAS_WIDTH / 2,
			CANVAS_HEIGHT - 40,
		);
		context.restore();
	}
}
