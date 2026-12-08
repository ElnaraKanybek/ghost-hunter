import Input from "@lib/Input.js";
import State from "@lib/State.js";
import { CANVAS_HEIGHT, CANVAS_WIDTH } from "@src/config.js";
import { FontName, SoundName, StateName } from "@src/enums.js";
import drawButtonFrame from "@src/ui/drawButtonFrame.js";

// Layout over the end-screen images: their lower half is left empty for this.
const RESULT_Y = 228;
const BUTTON_Y = 268;
const BUTTON_WIDTH = 154;
const BUTTON_HEIGHT = 28;

/**
 * Shared Win and Game Over screen: a full-screen image, how many ghosts were
 * captured, and a Title button. Enter returns to the title. Subclasses only
 * say which image to show.
 *
 * @extends {State<EndScreenProps>}
 */
export default class EndScreenState extends State {
	/** @type {EndScreenProps} */
	result = { captured: 0, total: 0 };

	/**
	 * The image filling the screen. Each subclass overrides this.
	 *
	 * @returns {string} An ImageName value.
	 */
	get backgroundImage() {
		throw new Error("An end screen must say which image it shows.");
	}

	/**
	 * Stops the gameplay music and remembers the result to show.
	 *
	 * @param {EndScreenProps} props Ghosts captured and how many there were.
	 * @returns {void}
	 */
	enter(props) {
		super.enter(props);
		this.result = props;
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

		context.imageSmoothingEnabled = true;
		this.game.images
			.get(this.backgroundImage)
			.render(context, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

		context.textAlign = "center";
		context.textBaseline = "middle";

		context.font = `10px ${FontName.Hud}`;
		context.fillStyle = "white";
		context.fillText(
			`Ghosts captured: ${this.result.captured} / ${this.result.total}`,
			CANVAS_WIDTH / 2,
			RESULT_Y,
		);

		drawButtonFrame(context, BUTTON_Y, BUTTON_WIDTH, BUTTON_HEIGHT);
		context.font = `14px ${FontName.Menu}`;
		context.fillText("Title", CANVAS_WIDTH / 2, BUTTON_Y);

		context.restore();
	}
}
