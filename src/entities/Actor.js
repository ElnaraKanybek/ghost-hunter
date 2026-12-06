import Sprite from "@lib/Sprite.js";
import Vector from "@lib/Vector.js";
import { Direction } from "@src/enums.js";
import TileMap from "@src/systems/TileMap.js";

/**
 * Shared body and movement for the player and the ghosts. The sprite is bigger than the body: only the hurtbox
 * collides with walls and furniture.
 */
export default class Actor {
	/** @type {TileMap} */
	map;

	/** @type {Vector} Top-left of the sprite, in world pixels. */
	position;

	/** @type {Vector} Sprite size. */
	dimensions = new Vector(32, 32);

	/** @type {Vector} Where the hurtbox starts inside the sprite. */
	hurtboxOffset = new Vector(11, 20);

	/** @type {Vector} Hurtbox size. */
	hurtboxDimensions = new Vector(10, 10);

	/** @type {Facing} Which sprite row to draw. */
	facing = Direction.Down;

	/**
	 * @param {TileMap} map Map the actor moves in.
	 * @param {number} x Initial sprite left, in pixels.
	 * @param {number} y Initial sprite top, in pixels.
	 */
	constructor(map, x, y) {
		this.map = map;
		this.position = new Vector(x, y);
	}

	/**
	 * Returns the actor's body box. It collides with walls in canOccupy(),
	 * touches other actors, and its bottom edge sets the draw order (sortY).
	 *
	 * @param {Vector} [position=this.position] Position used to calculate the hurtbox.
	 * @returns {CollisionRectangle} Hurtbox.
	 */
	getHurtbox(position = this.position) {
		return {
			x: position.x + this.hurtboxOffset.x,
			y: position.y + this.hurtboxOffset.y,
			width: this.hurtboxDimensions.x,
			height: this.hurtboxDimensions.y,
		};
	}

	/** @returns {Point} The middle of the hurtbox, in world pixels. */
	get center() {
		const hurtbox = this.getHurtbox();

		return {
			x: hurtbox.x + hurtbox.width / 2,
			y: hurtbox.y + hurtbox.height / 2,
		};
	}

	/** @returns {number} Bottom of the hurtbox, for depth sorting with furniture. */
	get sortY() {
		const hurtbox = this.getHurtbox();

		return hurtbox.y + hurtbox.height;
	}

	/**
	 * Returns whether the actor fits at a position: its hurtbox touches no
	 * wall and no furniture.
	 *
	 * @param {Vector} position Candidate top-left position.
	 * @returns {boolean} Whether the actor can stand there.
	 */
	canOccupy(position) {
		return this.map.isAreaOpen(this.getHurtbox(position));
	}

	/**
	 * Moves by dx and dy, one pixel at a time and one axis at a time,
	 * stopping flush against anything solid. Moving each axis on its own lets
	 * the actor slide along a wall when walking diagonally into it.
	 *
	 * @param {number} dx Pixels to move on x.
	 * @param {number} dy Pixels to move on y.
	 * @returns {boolean} Whether something blocked the move.
	 */
	move(dx, dy) {
		const blockedX = this.moveAxis(new Vector(Math.sign(dx), 0), Math.abs(dx));
		const blockedY = this.moveAxis(new Vector(0, Math.sign(dy)), Math.abs(dy));

		return blockedX || blockedY;
	}

	/**
	 * Steps along one axis until it has moved `distance` or the next step is
	 * blocked. Small steps mean a long frame can never skip through a wall.
	 *
	 * @param {Vector} step One-pixel step, like (1, 0) for right.
	 * @param {number} distance Pixels to try to move.
	 * @returns {boolean} Whether the actor was blocked before the end.
	 */
	moveAxis(step, distance) {
		let moved = 0;

		while (moved < distance) {
			const amount = Math.min(1, distance - moved);
			const next = new Vector(
				this.position.x + step.x * amount,
				this.position.y + step.y * amount,
			);

			if (!this.canOccupy(next)) {
				return true;
			}

			this.position = next;
			moved += amount;
		}

		return false;
	}

	/**
	 * Changes which way the actor faces.
	 *
	 * @param {Facing} direction New facing direction.
	 * @returns {boolean} Whether the facing direction changed.
	 */
	setFacing(direction) {
		if (this.facing === direction) {
			return false;
		}

		this.facing = direction;
		return true;
	}

	/**
	 * Draws a sprite at the actor's position, on whole pixels.
	 *
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @param {Sprite} sprite Frame to draw.
	 * @returns {void}
	 */
	renderFrame(context, sprite) {
		sprite.render(
			context,
			Math.round(this.position.x),
			Math.round(this.position.y),
		);
	}

	/**
	 * Fills the hurtbox, for collision debugging (press Q).
	 *
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @param {string} colour Fill colour.
	 * @returns {void}
	 */
	renderHurtbox(context, colour) {
		const { x, y, width, height } = this.getHurtbox();

		context.save();
		context.fillStyle = colour;
		context.fillRect(x, y, width, height);
		context.restore();
	}
}
