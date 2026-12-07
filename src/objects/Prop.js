import Animation from "@lib/Animation.js";
import Images from "@lib/Images.js";
import Sprite from "@lib/Sprite.js";

/** A props.json kind for things mounted on a wall, like portraits. */
const WALL_KIND = "wall";

/**
 * A piece of furniture or wall decoration, set up from its entry in
 * Gravewood's props.json: the anchor says where it stands, the collision box
 * (if any) blocks movement, and lit candles play their flame animation.
 */
export default class Prop {
	/** @type {CollisionRectangle | null} The part that blocks movement, in pixels. */
	hitbox = null;

	/**
	 * @param {PropPlacement} placement Where the level puts it.
	 * @param {GravewoodProp} definition Its entry in props.json.
	 * @param {Images} images Loaded images. Each prop's image uses its props.json name.
	 */
	constructor(placement, definition, images) {
		const [anchorX, anchorY] = definition.anchor;
		const [width, height] = definition.anim?.frame_size ?? definition.canvas;

		// The anchor point lands on the placement, so the top-left is offset by it.
		this.x = placement.x - anchorX;
		this.y = placement.y - anchorY;

		/** Where the prop touches the floor, for depth sorting with actors. */
		this.sortY = placement.y;

		this.isOnWall = definition.kind === WALL_KIND;

		// Gravewood's only animated props are the lit candelabra and sconce.
		this.isLight = definition.anim !== undefined;

		/** Where the flames are: the top middle of the prop, in pixels. */
		this.lightPoint = { x: this.x + width / 2, y: this.y + 4 };

		if (definition.collision) {
			const [x, y, w, h] = definition.collision;
			this.hitbox = { x: this.x + x, y: this.y + y, width: w, height: h };
		}

		// Animated props are a horizontal strip of frames; still props are one.
		const frameCount = definition.anim?.frames ?? 1;
		const frames = [];
		for (let i = 0; i < frameCount; i++) {
			frames.push(
				new Sprite(images.get(placement.name), i * width, 0, width, height),
			);
		}

		this.animation = new Animation(frames, 1 / (definition.anim?.fps ?? 1));
	}

	/**
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	update(dt) {
		this.animation.update(dt);
	}

	/**
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @returns {void}
	 */
	render(context) {
		this.animation.getCurrentFrame().render(context, this.x, this.y);
	}
}
