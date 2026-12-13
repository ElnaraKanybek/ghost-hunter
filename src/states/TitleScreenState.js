import Input from "@lib/Input.js";
import State from "@lib/State.js";
import { MusicTracks } from "@src/assets.js";
import { CANVAS_HEIGHT, CANVAS_WIDTH } from "@src/config.js";
import { FontName, ImageName, SoundName, StateName } from "@src/enums.js";

/** The menu buttons, top to bottom, and the state each one opens. */
const MENU_OPTIONS = [
	// Play shows the headphones warning first, which then starts the game.
	{ label: "Play", state: StateName.Warning, isEnabled: true },
	{ label: "Instructions", state: StateName.Instructions, isEnabled: true },
];

// Button layout, measured off the title screen mockup and scaled to 640 x 360.
const FIRST_BUTTON_Y = 242;
const BUTTON_SPACING = 35;
const BUTTON_WIDTH = 154;
const BUTTON_HEIGHT = 28;

/**
 * Shows background.png with Play and Instructions buttons on top. w and s
 * move the highlight between them and Enter opens the highlighted one.
 *
 * @extends {State<unknown>}
 */
export default class TitleScreenState extends State {
	/** Index of the highlighted button. */
	selected = 0;

	/**
	 * Starts the title music with Play highlighted.
	 *
	 * @param {unknown} props Transition data (unused).
	 * @returns {void}
	 */
	enter(props) {
		super.enter(props);
		this.selected = 0;
		this.game.music.play(MusicTracks.Title);
	}

	/**
	 * Moves the highlight with w and s, and opens the highlighted button
	 * with Enter.
	 *
	 * @param {number} _dt Elapsed seconds.
	 * @returns {void}
	 */
	update(_dt) {
		const { input, sounds, stateMachine } = this.game;

		if (
			input.isKeyPressed(Input.KEYS.W) ||
			input.isKeyPressed(Input.KEYS.ARROW_UP)
		) {
			this.moveSelection(-1);
		} else if (
			input.isKeyPressed(Input.KEYS.S) ||
			input.isKeyPressed(Input.KEYS.ARROW_DOWN)
		) {
			this.moveSelection(1);
		}

		if (input.isKeyPressed(Input.KEYS.ENTER)) {
			const option = MENU_OPTIONS[this.selected];

			if (option.isEnabled) {
				sounds.play(SoundName.MenuSelect);
				stateMachine.change(option.state);
			}
		}
	}

	/**
	 * Moves the highlight up or down, wrapping around at either end.
	 *
	 * @param {number} step -1 for up, 1 for down.
	 * @returns {void}
	 */
	moveSelection(step) {
		this.selected =
			(this.selected + step + MENU_OPTIONS.length) % MENU_OPTIONS.length;
		this.game.sounds.play(SoundName.MenuMove);
	}

	/**
	 * Draws the background, then the buttons over it.
	 *
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @returns {void}
	 */
	render(context) {
		context.save();

		// background.png is a large painting, so it is scaled down smoothly.
		// Pixel-art mode turns smoothing off.
		context.imageSmoothingEnabled = true;
		this.game.images
			.get(ImageName.TitleBackground)
			.render(context, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

		context.textAlign = "center";
		context.textBaseline = "middle";
		context.font = `14px ${FontName.Menu}`;

		MENU_OPTIONS.forEach((option, index) => {
			const y = FIRST_BUTTON_Y + index * BUTTON_SPACING;
			const isSelected = index === this.selected;

			if (isSelected) {
				this.renderButtonFrame(context, y);
			}

			context.fillStyle = isSelected ? "#ffffff" : "#c9c6d3";
			context.fillText(option.label, CANVAS_WIDTH / 2, y);
		});

		context.restore();
	}

	/**
	 * Draws the dark, glowing, framed box behind the highlighted button.
	 *
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @param {number} centerY Vertical middle of the button's text.
	 * @returns {void}
	 */
	renderButtonFrame(context, centerY) {
		const x = (CANVAS_WIDTH - BUTTON_WIDTH) / 2;
		const y = centerY - BUTTON_HEIGHT / 2;

		context.save();
		context.fillStyle = "rgba(8, 6, 14, 0.9)";
		context.fillRect(x, y, BUTTON_WIDTH, BUTTON_HEIGHT);

		context.shadowColor = "rgba(255, 255, 255, 0.9)";
		context.shadowBlur = 6;
		context.strokeStyle = "#ecebf2";
		context.lineWidth = 2;
		context.strokeRect(x, y, BUTTON_WIDTH, BUTTON_HEIGHT);

		// A small notch on each corner, like the frame in the mockup.
		context.shadowBlur = 0;
		context.fillStyle = "#ecebf2";
		for (const cornerX of [x - 2, x + BUTTON_WIDTH - 2]) {
			for (const cornerY of [y - 2, y + BUTTON_HEIGHT - 2]) {
				context.fillRect(cornerX, cornerY, 4, 4);
			}
		}
		context.restore();
	}
}
