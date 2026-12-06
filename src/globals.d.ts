// Every typedef used by more than one file goes in here, so the whole game
// shares one definition. A typedef only one file uses can stay in that file.
//
// For example:
//
// /** Where an enemy spawns, read from a level's JSON. */
// type SpawnPoint = {
// 	x: number;
// 	y: number;
// 	type: EnemyType;
// };

declare global {
	/** A position in pixels, used by the map, the actors and the flashlight. */
	type Point = {
		x: number;
		y: number;
	};

	/** A tile position: column and row on the map grid. */
	type TilePosition = {
		col: number;
		row: number;
	};

	/** Any tile from a Gravewood tileset JSON: its name and where it is on the sheet. */
	type GravewoodTile = {
		index: number;
		name: string;
		x: number;
		y: number;
	};

	/** A wall tile. pattern_4x4 lists the corner terrain it fits (0 floor, 1 wall, 2 wall face, 255 any). */
	type GravewoodWallTile = GravewoodTile & {
		pattern_4x4: number[][];
	};

	/** A rug tile. Bit 8 = NW, 4 = NE, 2 = SW, 1 = SE corner is rug. */
	type GravewoodRugTile = GravewoodTile & {
		corner_bits_upper: number;
	};

	/** A floor tile. weight is how often it is picked at random; 0 means only by hand. */
	type GravewoodFloorTile = GravewoodTile & {
		weight: number;
	};

	/** The Gravewood tileset files, as loaded by gravewood.js. */
	type GravewoodData = {
		wall: { tiles: GravewoodWallTile[] };
		features: { tiles: GravewoodTile[] };
		parquet: { tiles: GravewoodFloorTile[] };
		rug: { tiles: GravewoodRugTile[] };
	};

	/** A wall decoration, like a window. col and row are its upper wall-face tile. */
	type FeaturePlacement = TilePosition & {
		name: string;
	};

	/** Everything needed to build one level. */
	type LevelDefinition = {
		vertices: readonly string[];
		features: readonly FeaturePlacement[];
		playerStart: TilePosition;
		ghostStarts: readonly TilePosition[];
	};

	/** One frame's rectangle on a sprite sheet, used by Sprite.loadByConfig(). */
	type SpriteFrameDefinition = {
		x: number;
		y: number;
		width: number;
		height: number;
	};

	// Uncomment if you load lib/Matter.js in index.html.
	// // biome-ignore lint/suspicious/noExplicitAny: this copy of Matter ships without types.
	// const Matter: any;
}

export {};
