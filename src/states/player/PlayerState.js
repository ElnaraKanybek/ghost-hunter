import Animation from "@lib/Animation.js";
import Sprite from "@lib/Sprite.js";
import State from "@lib/State.js";
import { Direction } from "@src/enums.js";

/** The row each direction uses on the player sheets: front, back, right, left. */
const SHEET_ROWS = {
	[Direction.Down]: 0,
	[Direction.Up]: 1,
	[Direction.Right]: 2,
	[Direction.Left]: 3,
};

/**
 * Base state for one player behaviour, its animation and drawing.
 *
 * @template [Props=unknown] Transition data type.
 * @extends {State<Props>}
 */
export default class PlayerState extends State {
	/** @type {Player} */
	player;

	/** @type {Animation<Sprite> | undefined} */
	animation;

	/**
	 * @param {GameServices} game Game services.
	 * @param {Player} player Player that owns this state.
	 */
	constructor(game, player) {
		super(game);
		this.player = player;
	}

	/**
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	update(dt) {
		this.animation?.update(dt);
	}

	/**
	 * Draws this state's current frame at the player's position.
	 *
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @returns {void}
	 */
	render(context) {
		const frame = this.animation?.getCurrentFrame();

		if (frame) {
			this.player.renderFrame(context, frame);
		}
	}

	/**
	 * Cuts one row of frames per direction from an Apocalypse sheet. The last
	 * column of each sheet is a text label, so only frameCount frames are cut.
	 *
	 * @param {string} imageName Sheet to cut.
	 * @param {number} frameCount Frames per row.
	 * @returns {Record<Facing, Sprite[]>} Frames by direction.
	 */
	loadFrames(imageName, frameCount) {
		const sheet = this.game.images.get(imageName);
		const { x: width, y: height } = this.player.dimensions;

		/** @param {Facing} facing @returns {Sprite[]} */
		const row = (facing) =>
			Array.from(
				{ length: frameCount },
				(_, col) =>
					new Sprite(
						sheet,
						col * width,
						SHEET_ROWS[facing] * height,
						width,
						height,
					),
			);

		return {
			[Direction.Down]: row(Direction.Down),
			[Direction.Up]: row(Direction.Up),
			[Direction.Right]: row(Direction.Right),
			[Direction.Left]: row(Direction.Left),
		};
	}
}
