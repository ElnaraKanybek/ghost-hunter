import Images from "@lib/Images.js";
import Sprite from "@lib/Sprite.js";
import { TILE_SIZE } from "@src/config.js";
import { ImageName, TileSymbol } from "@src/enums.js";

/**
 * The mansion's tiles, built from a layout of strings. It draws the floor and
 * walls, and answers two questions: does a wall stop light here, and is this
 * rectangle free to stand in?
 */
export default class TileMap {
	/** @type {boolean[][]} Whether each tile is a wall, indexed [row][col]. */
	walls;

	/** @type {Point} Top-left of the player's starting tile, in pixels. */
	playerStart = { x: 0, y: 0 };

	/** @type {Point[]} Top-left of each ghost's starting tile, in pixels. */
	ghostStarts = [];

	/**
	 * @param {readonly string[]} layout One string per row, one character per tile.
	 * @param {Images} images Loaded images.
	 */
	constructor(layout, images) {
		this.rows = layout.length;
		this.cols = layout[0].length;
		this.walls = layout.map((line) =>
			[...line].map((symbol) => symbol === TileSymbol.Wall),
		);

		layout.forEach((line, row) => {
			[...line].forEach((symbol, col) => {
				const position = { x: col * TILE_SIZE, y: row * TILE_SIZE };

				if (symbol === TileSymbol.PlayerStart) {
					this.playerStart = position;
				} else if (symbol === TileSymbol.Ghost) {
					this.ghostStarts.push(position);
				}
			});
		});

		const wallSheet = images.get(ImageName.ManorWall);

		// The dark top of a wall, seen from above.
		this.wallTopSprite = new Sprite(wallSheet, 16, 0, TILE_SIZE, TILE_SIZE);

		// The wallpaper and wainscot on the side of a wall that faces the room.
		this.wallFaceSprite = new Sprite(wallSheet, 48, 16, TILE_SIZE, TILE_SIZE);

		this.floorSprites = Sprite.loadByGrid(
			images.get(ImageName.Parquet),
			TILE_SIZE,
			TILE_SIZE,
		);
	}

	/**
	 * Returns whether the tile at a column and row is a wall. Anything outside
	 * the map counts as a wall, so nothing can leave it.
	 *
	 * @param {number} col Tile column.
	 * @param {number} row Tile row.
	 * @returns {boolean} Whether the tile is a wall.
	 */
	isWall(col, row) {
		if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) {
			return true;
		}

		return this.walls[row][col];
	}

	/**
	 * Returns whether a wall stops light at a pixel. The flashlight uses this.
	 *
	 * @param {number} x Pixel x.
	 * @param {number} y Pixel y.
	 * @returns {boolean} Whether the pixel is inside a wall.
	 */
	blocksLight(x, y) {
		return this.isWall(Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE));
	}

	/**
	 * Returns whether a rectangle touches no wall, like isAreaOpen() in Zelda.
	 * Actors call this before every step they take.
	 *
	 * @param {CollisionRectangle} rectangle Rectangle in pixels, like a hurtbox.
	 * @returns {boolean} Whether the rectangle is free.
	 */
	isAreaOpen(rectangle) {
		// Only the tiles under the rectangle can touch it. Subtracting a tiny
		// amount keeps a rectangle that ends exactly on a tile edge out of the
		// next tile.
		const firstCol = Math.floor(rectangle.x / TILE_SIZE);
		const lastCol = Math.floor(
			(rectangle.x + rectangle.width - 0.01) / TILE_SIZE,
		);
		const firstRow = Math.floor(rectangle.y / TILE_SIZE);
		const lastRow = Math.floor(
			(rectangle.y + rectangle.height - 0.01) / TILE_SIZE,
		);

		for (let row = firstRow; row <= lastRow; row++) {
			for (let col = firstCol; col <= lastCol; col++) {
				if (this.isWall(col, row)) {
					return false;
				}
			}
		}

		return true;
	}

	/**
	 * Draws every tile: floor planks, wall faces and wall tops.
	 *
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @returns {void}
	 */
	render(context) {
		for (let row = 0; row < this.rows; row++) {
			for (let col = 0; col < this.cols; col++) {
				const x = col * TILE_SIZE;
				const y = row * TILE_SIZE;

				if (!this.isWall(col, row)) {
					// Mixing the column and row picks a plank pattern that looks
					// random but is the same every frame.
					const variant = (col * 7 + row * 13) % this.floorSprites.length;
					this.floorSprites[variant].render(context, x, y);
				} else if (!this.isWall(col, row + 1)) {
					this.wallFaceSprite.render(context, x, y);
				} else {
					this.wallTopSprite.render(context, x, y);
				}
			}
		}
	}
}
