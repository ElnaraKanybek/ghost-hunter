import Input from "@lib/Input.js";
import State from "@lib/State.js";
import { MusicTracks } from "@src/assets.js";
import { CANVAS_HEIGHT, CANVAS_WIDTH, DEBUG_TOGGLE_KEY } from "@src/config.js";
import { FontName, StateName } from "@src/enums.js";
import { MANSION } from "@src/levels.js";
import Camera from "@src/systems/Camera.js";
import TileMap from "@src/systems/TileMap.js";

/**
 * Runs the game itself.
 *
 * @extends {State<unknown>}
 */
export default class PlayState extends State {
	/** @type {TileMap | undefined} */
	map;

	/** @type {Camera | undefined} */
	camera;

	/**
	 * @param {unknown} props Transition data (unused).
	 * @returns {void}
	 */
	enter(props) {
		super.enter(props);
		this.map = new TileMap(MANSION, this.game.images);
		this.camera = new Camera(this.map.width, this.map.height);
		this.camera.follow(this.map.playerStart);
		this.game.music.play(MusicTracks.Play);
	}

	/**
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	update(dt) {
		const { debug, input, stateMachine } = this.game;

		this.map?.update(dt);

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
		if (this.map && this.camera) {
			context.save();
			this.camera.apply(context);
			this.map.render(context, this.camera);
			context.restore();
		}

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
