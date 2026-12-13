import Input from "@lib/Input.js";
import State from "@lib/State.js";
import { CANVAS_HEIGHT, CANVAS_WIDTH } from "@src/config.js";
import { SoundName, StateName } from "@src/enums.js";

/**
 * Shared Win and Game Over screen: a full-screen image, which already has its
 * own "Press Enter" written on it. Enter returns to the title. Subclasses say
 * which image to show, and can change where Enter goes.
 *
 * @extends {State<unknown>}
 */
export default class EndScreenState extends State {
	/**
	 * The image filling the screen. Each subclass overrides this.
	 *
	 * @returns {string} An ImageName value.
	 */
	get backgroundImage() {
		throw new Error("An end screen must say which image it shows.");
	}

	/** @returns {string} The StateName that Enter opens. */
	get nextState() {
		return StateName.TitleScreen;
	}

	/** @returns {MusicTrack | null} Music to play here, or null for silence. */
	get musicTrack() {
		return null;
	}

	/**
	 * Swaps the gameplay music for this screen's track, or for silence.
	 *
	 * @param {unknown} props Transition data (unused).
	 * @returns {void}
	 */
	enter(props) {
		super.enter(props);
		const track = this.musicTrack;

		if (track) {
			this.game.music.play(track);
		} else {
			this.game.music.stop();
		}
	}

	/**
	 * @param {number} _dt Elapsed seconds.
	 * @returns {void}
	 */
	update(_dt) {
		const { input, sounds, stateMachine } = this.game;

		if (input.isKeyPressed(Input.KEYS.ENTER)) {
			sounds.play(SoundName.MenuSelect);
			stateMachine.change(this.nextState);
		}
	}

	/**
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @returns {void}
	 */
	render(context) {
		context.save();

		// The images are large paintings, so they're scaled down smoothly.
		// Pixel-art mode turns smoothing off.
		context.imageSmoothingEnabled = true;
		this.game.images
			.get(this.backgroundImage)
			.render(context, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

		context.restore();
	}
}
