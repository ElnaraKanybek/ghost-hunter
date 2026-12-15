import Animation from "@lib/Animation.js";
import { isAABBCollision } from "@lib/Collision.js";
import Images from "@lib/Images.js";
import Sprite from "@lib/Sprite.js";
import { TILE_SIZE } from "@src/config.js";
import { ImageName, TileSymbol } from "@src/enums.js";
import { getGravewood } from "@src/gravewood.js";
import Prop from "@src/objects/Prop.js";
import Camera from "./Camera.js";

/**
 * What a corner point can be. These numbers are the ones Gravewood's
 * pattern_4x4 lists use, so a pattern can be compared to the map directly.
 */
const Terrain = {
	Floor: 0,
	Wall: 1,
	Face: 2,
};

/** In a pattern_4x4 list, this number matches any terrain. */
const ANY_TERRAIN = 255;

/** Frames per second of the fireplace flames. */
const FIRE_FPS = 8;

/**
 * The mansion, autotiled the way the Gravewood pack describes it.
 *
 * A level marks the terrain of each corner point. Every tile sits between
 * four corner points and picks its sprite from them:
 * - all four corners floor: a parquet plank (or a rug piece, by its rug corners)
 * - otherwise: the wall tile whose pattern_4x4 matches the 4 x 4 block of
 *   corners around it, which gives the right wall top, edge, corner or face
 *
 * Props (furniture, portraits, candles) come from props.json. Floor props
 * block movement with their collision box; wall props never do.
 *
 * For collision, every corner point owns the 16 x 16 square centred on it,
 * so a pixel is solid when its nearest corner is wall or wall face. That
 * keeps the solid area close to the wall lines drawn on edge tiles.
 */
export default class TileMap {
	/** @type {number[][]} Terrain of each corner point, indexed [row][col]. */
	terrain = [];

	/** @type {boolean[][]} Whether each corner point has rug on it. */
	rug = [];

	/** @type {Sprite[][]} The sprite drawn on each tile, indexed [row][col]. */
	tiles = [];

	/** @type {{ col: number, row: number, animation: Animation<Sprite> }[]} */
	animatedTiles = [];

	/** @type {Prop[]} Portraits and sconces, drawn right on the wall. */
	wallProps = [];

	/** @type {Prop[]} Furniture, sorted top to bottom so lower ones draw in front. */
	floorProps = [];

	/** @type {Point[]} Where every candle flame and the fire are, in pixels. */
	lights = [];

	/** @type {Point} Top-left of the player's starting tile, in pixels. */
	playerStart;

	/** @type {GhostStart[]} Each ghost's kind and the top-left of its starting tile, in pixels. */
	ghostStarts;

	/**
	 * @param {LevelDefinition} level Level to build.
	 * @param {Images} images Loaded images.
	 */
	constructor(level, images) {
		this.images = images;
		this.gravewood = getGravewood();
		this.rows = level.vertices.length - 1;
		this.cols = level.vertices[0].length - 1;
		this.width = this.cols * TILE_SIZE;
		this.height = this.rows * TILE_SIZE;
		this.playerStart = toPixels(level.playerStart);
		this.ghostStarts = level.ghostStarts.map((start) => ({
			...toPixels(start),
			type: start.type,
		}));

		this.readCorners(level.vertices);

		// Floor tiles under a window get moonlight, so find the windows first.
		const moonlitTiles = new Set(
			level.features
				.filter((feature) => feature.name === "window")
				.map((feature) => `${feature.col},${feature.row + 2}`),
		);

		for (let row = 0; row < this.rows; row++) {
			this.tiles.push([]);

			for (let col = 0; col < this.cols; col++) {
				const isFloor = this.cornersOf(col, row).every(
					(terrain) => terrain === Terrain.Floor,
				);

				this.tiles[row].push(
					isFloor
						? this.pickFloorSprite(col, row, moonlitTiles.has(`${col},${row}`))
						: this.pickWallSprite(col, row),
				);
			}
		}

		for (const feature of level.features) {
			this.placeFeature(feature);
		}

		for (const placement of level.props) {
			const prop = new Prop(
				placement,
				this.gravewood.props[placement.name],
				images,
			);

			(prop.isOnWall ? this.wallProps : this.floorProps).push(prop);
		}

		this.floorProps.sort((a, b) => a.sortY - b.sortY);
		// Candles and the fireplace give light.
		this.lights = [
			...[...this.wallProps, ...this.floorProps]
				.filter((prop) => prop.isLight)
				.map((prop) => prop.lightPoint),
			...this.animatedTiles.map(({ col, row }) => ({
				x: (col + 0.5) * TILE_SIZE,
				y: (row + 0.5) * TILE_SIZE,
			})),
		];
	}

	/**
	 * Turns the level's characters into terrain. A wall point with floor right
	 * below it becomes wall face, which is what makes Gravewood draw the
	 * wallpapered front of a wall above a room.
	 *
	 * @param {readonly string[]} vertices One string per row of corner points.
	 * @returns {void}
	 */
	readCorners(vertices) {
		vertices.forEach((line, row) => {
			this.terrain.push([]);
			this.rug.push([]);

			[...line].forEach((symbol, col) => {
				const below = vertices[row + 1]?.[col] ?? TileSymbol.Wall;

				if (symbol !== TileSymbol.Wall) {
					this.terrain[row].push(Terrain.Floor);
				} else if (below !== TileSymbol.Wall) {
					this.terrain[row].push(Terrain.Face);
				} else {
					this.terrain[row].push(Terrain.Wall);
				}

				this.rug[row].push(symbol === TileSymbol.Rug);
			});
		});
	}

	/**
	 * Returns a corner point's terrain. Outside the map counts as wall.
	 *
	 * @param {number} col Corner column.
	 * @param {number} row Corner row.
	 * @returns {number} A Terrain value.
	 */
	terrainAt(col, row) {
		return this.terrain[row]?.[col] ?? Terrain.Wall;
	}

	/**
	 * @param {number} col Tile column.
	 * @param {number} row Tile row.
	 * @returns {number[]} The tile's NW, NE, SW and SE corner terrain.
	 */
	cornersOf(col, row) {
		return [
			this.terrainAt(col, row),
			this.terrainAt(col + 1, row),
			this.terrainAt(col, row + 1),
			this.terrainAt(col + 1, row + 1),
		];
	}

	/**
	 * Picks the wall tile whose pattern_4x4 matches the 4 x 4 block of corner
	 * points around this tile (one extra point on every side). The first
	 * match in the JSON wins, the same order the pack uses.
	 *
	 * @param {number} col Tile column.
	 * @param {number} row Tile row.
	 * @returns {Sprite} The matching wall sprite.
	 */
	pickWallSprite(col, row) {
		const tile = this.gravewood.wall.tiles.find((candidate) =>
			candidate.pattern_4x4.every((patternRow, i) =>
				patternRow.every(
					(expected, j) =>
						expected === ANY_TERRAIN ||
						expected === this.terrainAt(col - 1 + j, row - 1 + i),
				),
			),
		);

		if (!tile) {
			throw new Error(`No Gravewood wall tile fits tile (${col}, ${row}).`);
		}

		return this.makeSprite(ImageName.ManorWall, tile);
	}

	/**
	 * Picks a floor sprite: a rug piece if any corner has rug, moonlight under
	 * a window, otherwise a parquet plank chosen by the tiles' weights.
	 *
	 * @param {number} col Tile column.
	 * @param {number} row Tile row.
	 * @param {boolean} isMoonlit Whether a window is right above.
	 * @returns {Sprite} The floor sprite.
	 */
	pickFloorSprite(col, row, isMoonlit) {
		// Each rug corner adds its bit: NW 8, NE 4, SW 2, SE 1.
		const rugBits =
			(this.rug[row][col] ? 8 : 0) +
			(this.rug[row][col + 1] ? 4 : 0) +
			(this.rug[row + 1][col] ? 2 : 0) +
			(this.rug[row + 1][col + 1] ? 1 : 0);

		if (rugBits > 0) {
			const rugTile = this.gravewood.rug.tiles.find(
				(tile) => tile.corner_bits_upper === rugBits,
			);

			if (rugTile) {
				return this.makeSprite(ImageName.Rug, rugTile);
			}
		}

		const planks = this.gravewood.parquet.tiles;

		if (isMoonlit) {
			const moonlight = planks.find(
				(tile) => tile.name === "parquet_moonlight",
			);

			if (moonlight) {
				return this.makeSprite(ImageName.Parquet, moonlight);
			}
		}

		// Weighted pick: a plank with weight 50 is chosen 50 times as often as
		// one with weight 1. The "random" number comes from the tile position,
		// so the floor looks the same every game.
		const totalWeight = planks.reduce((sum, tile) => sum + tile.weight, 0);
		// `>>> 0` keeps the mixed number positive.
		let roll = (((col * 73856093) ^ (row * 19349663)) >>> 0) % totalWeight;

		for (const tile of planks) {
			if (roll < tile.weight) {
				return this.makeSprite(ImageName.Parquet, tile);
			}

			roll -= tile.weight;
		}

		return this.makeSprite(ImageName.Parquet, planks[0]);
	}

	/**
	 * Swaps the wall-face sprites under a feature for the feature's own, like
	 * a window or a fireplace. Two-tile features (names ending in _l and _r)
	 * cover two columns. An animated fireplace gets its flame frames.
	 *
	 * @param {FeaturePlacement} feature Feature to place.
	 * @returns {void}
	 */
	placeFeature({ name, col, row }) {
		const isWide = this.findFeatureTile(`${name}_upper_l`) !== undefined;
		const sides = isWide ? ["_l", "_r"] : [""];

		sides.forEach((side, offset) => {
			const upper = this.findFeatureTile(`${name}_upper${side}`);
			const lower = this.findFeatureTile(`${name}_lower${side}`);

			if (upper) {
				this.tiles[row][col + offset] = this.makeSprite(
					ImageName.WallFeatures,
					upper,
				);
			}
			if (lower) {
				this.tiles[row + 1][col + offset] = this.makeSprite(
					ImageName.WallFeatures,
					lower,
				);
			}

			// Animated features have frames named _f0, _f1, ...
			const frames = [];
			for (
				let tile = this.findFeatureTile(`${name}_lower${side}_f0`);
				tile;
				tile = this.findFeatureTile(`${name}_lower${side}_f${frames.length}`)
			) {
				frames.push(this.makeSprite(ImageName.WallFeatures, tile));
			}

			if (frames.length > 0) {
				this.animatedTiles.push({
					col: col + offset,
					row: row + 1,
					animation: new Animation(frames, 1 / FIRE_FPS),
				});
			}
		});
	}

	/**
	 * @param {string} name Tile name from wall_features_ash_blue.json.
	 * @returns {GravewoodTile | undefined} The tile, if the sheet has it.
	 */
	findFeatureTile(name) {
		return this.gravewood.features.tiles.find((tile) => tile.name === name);
	}

	/**
	 * @param {string} imageName Sheet the tile is on.
	 * @param {GravewoodTile} tile Where the tile is on the sheet.
	 * @returns {Sprite} A 16 x 16 sprite of that tile.
	 */
	makeSprite(imageName, tile) {
		return new Sprite(
			this.images.get(imageName),
			tile.x,
			tile.y,
			TILE_SIZE,
			TILE_SIZE,
		);
	}

	/**
	 * Returns whether a pixel is solid: whether the corner point nearest to it
	 * is wall or wall face. Outside the map counts as solid.
	 *
	 * @param {number} x Pixel x.
	 * @param {number} y Pixel y.
	 * @returns {boolean} Whether the pixel blocks movement and light.
	 */
	isSolidAt(x, y) {
		const col = Math.round(x / TILE_SIZE);
		const row = Math.round(y / TILE_SIZE);

		return this.terrainAt(col, row) !== Terrain.Floor;
	}

	/**
	 * Returns whether a wall stops light at a pixel. The flashlight uses this.
	 *
	 * @param {number} x Pixel x.
	 * @param {number} y Pixel y.
	 * @returns {boolean} Whether the pixel is inside a wall.
	 */
	blocksLight(x, y) {
		return this.isSolidAt(x, y);
	}

	/**
	 * Returns whether a rectangle touches no wall and no furniture, like
	 * isAreaOpen() in Zelda.
	 * Actors call this before every step they take.
	 *
	 * @param {CollisionRectangle} rectangle Rectangle in pixels, like a hurtbox.
	 * @returns {boolean} Whether the rectangle is free.
	 */
	isAreaOpen(rectangle) {
		// Check every corner point whose square the rectangle overlaps. Adding
		// half a tile turns "nearest corner" into a floor(). Subtracting a tiny
		// amount keeps a rectangle that ends exactly on an edge out of the next
		// square.
		const half = TILE_SIZE / 2;
		const firstCol = Math.floor((rectangle.x + half) / TILE_SIZE);
		const lastCol = Math.floor(
			(rectangle.x + rectangle.width - 0.01 + half) / TILE_SIZE,
		);
		const firstRow = Math.floor((rectangle.y + half) / TILE_SIZE);
		const lastRow = Math.floor(
			(rectangle.y + rectangle.height - 0.01 + half) / TILE_SIZE,
		);

		for (let row = firstRow; row <= lastRow; row++) {
			for (let col = firstCol; col <= lastCol; col++) {
				if (this.terrainAt(col, row) !== Terrain.Floor) {
					return false;
				}
			}
		}

		return this.floorProps.every(
			(prop) => !prop.hitbox || !isAABBCollision(rectangle, prop.hitbox),
		);
	}

	/**
	 * Plays the fireplace flames and the candle flames.
	 *
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	update(dt) {
		for (const tile of this.animatedTiles) {
			tile.animation.update(dt);
			this.tiles[tile.row][tile.col] = tile.animation.getCurrentFrame();
		}

		for (const prop of [...this.wallProps, ...this.floorProps]) {
			prop.update(dt);
		}
	}

	/**
	 * Draws only the tiles the camera can see, not all 1,600 of them, and the
	 * wall props. Furniture is drawn by PlayState, sorted with the actors.
	 *
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @param {Camera} camera Camera looking at the map.
	 * @returns {void}
	 */
	render(context, camera) {
		const view = camera.visibleArea;
		const firstCol = Math.max(0, Math.floor(view.x / TILE_SIZE));
		const lastCol = Math.min(
			this.cols - 1,
			Math.floor((view.x + view.width) / TILE_SIZE),
		);
		const firstRow = Math.max(0, Math.floor(view.y / TILE_SIZE));
		const lastRow = Math.min(
			this.rows - 1,
			Math.floor((view.y + view.height) / TILE_SIZE),
		);

		for (let row = firstRow; row <= lastRow; row++) {
			for (let col = firstCol; col <= lastCol; col++) {
				this.tiles[row][col].render(context, col * TILE_SIZE, row * TILE_SIZE);
			}
		}

		for (const prop of this.wallProps) {
			prop.render(context);
		}
	}
}

/**
 * @param {TilePosition} tile Column and row.
 * @returns {Point} Top-left of that tile in pixels.
 */
function toPixels(tile) {
	return { x: tile.col * TILE_SIZE, y: tile.row * TILE_SIZE };
}
