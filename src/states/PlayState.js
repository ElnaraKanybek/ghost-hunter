import Input from "@lib/Input.js";
import State from "@lib/State.js";
import { MusicTracks } from "@src/assets.js";
import { DEBUG_TOGGLE_KEY } from "@src/config.js";
import Ghost from "@src/entities/Ghost.js";
import Player from "@src/entities/Player.js";
import { StateName } from "@src/enums.js";
import { MANSION } from "@src/levels.js";
import AmbientSounds from "@src/systems/AmbientSounds.js";
import Camera from "@src/systems/Camera.js";
import DarknessRenderer from "@src/systems/DarknessRenderer.js";
import Flashlight from "@src/systems/Flashlight.js";
import TileMap from "@src/systems/TileMap.js";

/**
 * Runs the game: the player sweeps the flashlight through the pitch-black
 * mansion, and the camera follows them.
 *
 * @extends {State<unknown>}
 */
export default class PlayState extends State {
	/** @type {TileMap | undefined} */
	map;

	/** @type {Camera | undefined} */
	camera;

	/** @type {Player | undefined} */
	player;

	/** @type {Flashlight | undefined} */
	flashlight;

	/** @type {DarknessRenderer | undefined} */
	darkness;

	/** @type {AmbientSounds | undefined} */
	ambientSounds;

	/** @type {Ghost[]} */
	ghosts = [];

	/**
	 * Builds a fresh mansion every time a game starts.
	 *
	 * @param {unknown} props Transition data (unused).
	 * @returns {void}
	 */
	enter(props) {
		super.enter(props);
		const map = new TileMap(MANSION, this.game.images);
		const player = new Player(this.game, map, map.playerStart);

		this.map = map;
		this.player = player;
		this.camera = new Camera(map.width, map.height);
		this.camera.follow(player.center);
		this.flashlight = new Flashlight(player, this.game);
		this.darkness = new DarknessRenderer(map.width, map.height);
		this.ambientSounds = new AmbientSounds(this.game);
		this.ghosts = map.ghostStarts.map(
			(tile) => new Ghost(this.game, map, tile),
		);
		this.game.music.play(MusicTracks.Play);
	}

	/**
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	update(dt) {
		const { debug, input, stateMachine } = this.game;
		const { map, camera, player, flashlight } = this;

		if (input.isKeyPressed(DEBUG_TOGGLE_KEY)) {
			debug.setVisible(!debug.isVisible);
		}

		if (!map || !camera || !player || !flashlight) {
			return;
		}

		map.update(dt);
		player.update(dt);
		camera.follow(player.center);
		flashlight.update(dt, player, map);
		this.ambientSounds?.update(dt);

		for (const ghost of this.ghosts) {
			// isLit is set before update() so the ghost reacts to this frame's beam.
			ghost.isLit = flashlight.isLit(ghost.center);
			ghost.update(dt);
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
		const { map, camera, player, flashlight, darkness } = this;

		if (!map || !camera || !player || !flashlight || !darkness) {
			return;
		}

		context.save();
		camera.apply(context);
		map.render(context, camera);

		// Furniture, ghosts and the player are drawn from top to bottom by where
		// they touch the floor, so the player can walk behind a sofa.
		const drawables = [...map.floorProps, ...this.ghosts, player].sort(
			(a, b) => a.sortY - b.sortY,
		);
		for (const drawable of drawables) {
			drawable.render(context);
		}

		// Everything above is dimmed unless the beam is on it.
		darkness.render(context, flashlight, map.lights);

		if (this.game.debug.isVisible) {
			player.renderHurtbox(context, "rgba(0, 255, 0, 0.5)");
			for (const ghost of this.ghosts) {
				// Red when the beam is on it, blue when not, even if invisible.
				ghost.renderHurtbox(
					context,
					ghost.isLit ? "rgba(255, 0, 0, 0.5)" : "rgba(0, 120, 255, 0.5)",
				);
			}
		}

		context.restore();
	}
}
