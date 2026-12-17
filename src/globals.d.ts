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

import type GhostEntity from "./entities/Ghost.js";
import type PlayerEntity from "./entities/Player.js";

declare global {
	type Player = PlayerEntity;
	type Ghost = GhostEntity;

	// Direction values shared by movement and directional animations.
	type Directions = {
		readonly Up: "up";
		readonly Down: "down";
		readonly Left: "left";
		readonly Right: "right";
	};

	/** One of the four directions the player sprite can face. */
	type Facing = Directions[keyof Directions];

	type PlayerStates = {
		readonly Idle: "idle";
		readonly Walk: "walk";
		readonly Dead: "dead";
	};

	type GhostStates = {
		readonly Wander: "wander";
		readonly Flee: "flee";
		readonly Chase: "chase";
		readonly Evade: "evade";
		readonly Captured: "captured";
	};

	/** One of the states a ghost can be in. */
	type GhostStateNames = GhostStates[keyof GhostStates];

	type GhostTypes = {
		readonly Wisp: "wisp";
		readonly Shy: "shy";
		readonly Hunter: "hunter";
	};

	/** One of the kinds of ghost a level can place. */
	type GhostTypeName = GhostTypes[keyof GhostTypes];

	/** Where a level puts a ghost, and which kind it is. */
	type GhostPlacement = TilePosition & {
		type: GhostTypeName;
	};

	/** A ghost's start once the level is built: its tile in pixels, and its kind. */
	type GhostStart = Point & {
		type: GhostTypeName;
	};

	/** A coloured light a ghost gives off through the darkness. */
	type Glow = {
		x: number;
		y: number;
		radius: number;
		/** Colour as "r, g, b", for rgba(). */
		color: string;
	};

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

	/**
	 * One prop from Gravewood's props.json. anchor is the point placed on the
	 * map; collision is [x, y, width, height] on the prop's own canvas, or null.
	 */
	type GravewoodProp = {
		kind: string;
		canvas: [number, number];
		anchor: [number, number];
		collision: [number, number, number, number] | null;
		anim?: { frames: number; frame_size: [number, number]; fps: number };
	};

	/** The Gravewood tileset files, as loaded by gravewood.js. */
	type GravewoodData = {
		wall: { tiles: GravewoodWallTile[] };
		features: { tiles: GravewoodTile[] };
		parquet: { tiles: GravewoodFloorTile[] };
		rug: { tiles: GravewoodRugTile[] };
		props: Record<string, GravewoodProp>;
	};

	/** A prop in a level: its props.json name and its anchor point, in pixels. */
	type PropPlacement = Point & {
		name: string;
	};

	/** A wall decoration, like a window. col and row are its upper wall-face tile. */
	type FeaturePlacement = TilePosition & {
		name: string;
	};

	/** Everything needed to build one level. */
	type LevelDefinition = {
		vertices: readonly string[];
		features: readonly FeaturePlacement[];
		props: readonly PropPlacement[];
		playerStart: TilePosition;
		ghostStarts: readonly GhostPlacement[];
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
