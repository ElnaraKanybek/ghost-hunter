import Input from "@lib/Input.js";
import State from "@lib/State.js";
import { MusicTracks } from "@src/assets.js";
import { CANVAS_HEIGHT, CANVAS_WIDTH, DEBUG_TOGGLE_KEY } from "@src/config.js";
import { FontName, StateName } from "@src/enums.js";
import { MANSION_LAYOUT } from "@src/levels.js";
import TileMap from "@src/systems/TileMap.js";

/**
 * Runs the game itself.
 *
 * @extends {State<unknown>}
 */
export default class PlayState extends State {
	/** @type {TileMap | undefined} */
	map;
	/**
	 * @param {unknown} props Transition data (unused).
	 * @returns {void}
	 */
	enter(props) {
		super.enter(props);
		this.map = new TileMap(MANSION_LAYOUT, this.game.images);
		this.game.music.play(MusicTracks.Play);
	}

	/**
	 * @param {number} _dt Elapsed seconds.
	 * @returns {void}
	 */
	update(_dt) {
		const { debug, input, stateMachine } = this.game;

		if (input.isKeyPressed(DEBUG_TOGGLE_KEY)) {
			debug.setVisible(!debug.isVisible);
		}

		// Placeholders so every transition can be tested until the real
		// win and loss conditions exist.
		if (input.isKeyPressed(Input.KEYS.ENTER)) {
			stateMachine.change(StateName.GameOver);
		} else if (input.isKeyPressed(Input.KEYS.SPACE)) {
			stateMachine.change(StateName.Win);
		}
	}

	/**
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @returns {void}
	 */
	render(context) {
		this.map?.render(context);
		context.fillStyle = "white";
		context.textAlign = "center";
		context.font = `8px ${FontName.Hud}`;
		context.fillText(
			"Enter: lose   Space: win",
			CANVAS_WIDTH / 2,
			CANVAS_HEIGHT / 2,
		);
	}
}
