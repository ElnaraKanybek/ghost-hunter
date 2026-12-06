// Central manifest passed to Game while it constructs image, font, and sound services.
// Add an entry here for every asset in assets/, using a name from enums.js.

import { FontName, ImageName, SoundName } from "./enums.js";

const GRAVEWOOD = "./assets/images/GravewoodManor_Lite/PNG/16";
const PLAYER = "./assets/images/Apocalypse Character Pack/Player";
const RPG_AUDIO = "./assets/sounds/kenney_rpg-audio/Audio";

/**
 * Font assets loaded during game initialization.
 *
 * @type {readonly FontDefinition[]}
 */
export const fontDefinitions = [
	{ name: FontName.Title, path: "./assets/fonts/Creepster-Regular.woff2" },
	{ name: FontName.Hud, path: "./assets/fonts/PressStart2P-Regular.woff2" },
];

/**
 * Image assets loaded during game initialization.
 *
 * @type {readonly ImageDefinition[]}
 */
export const imageDefinitions = [
	{
		name: ImageName.TitleBackground,
		path: "./assets/images/background.png",
		width: 1672,
		height: 941,
	},
	{
		name: ImageName.PlayerWalk,
		path: `${PLAYER}/Walk.png`,
		width: 160,
		height: 128,
	},
	{
		name: ImageName.PlayerIdle,
		path: `${PLAYER}/Idle.png`,
		width: 96,
		height: 128,
	},
	{
		name: ImageName.Ghosts,
		path: "./assets/images/monster-ghost-11variations.png",
		width: 192,
		height: 352,
	},
	{
		name: ImageName.Parquet,
		path: `${GRAVEWOOD}/tiles/parquet/tiles_16.png`,
		width: 96,
		height: 16,
	},
	{
		name: ImageName.ManorWall,
		path: `${GRAVEWOOD}/tiles/manor_wall_ash_blue/tiles_16.png`,
		width: 64,
		height: 128,
	},
	{
		name: ImageName.WallFeatures,
		path: `${GRAVEWOOD}/tiles/wall_features_ash_blue/tiles_16.png`,
		width: 128,
		height: 80,
	},
	{
		name: ImageName.Rug,
		path: `${GRAVEWOOD}/tiles/rug_wine/tiles_16.png`,
		width: 64,
		height: 64,
	},
	{
		name: ImageName.Armchair,
		path: `${GRAVEWOOD}/props/armchair.png`,
		width: 24,
		height: 24,
	},
	{
		name: ImageName.Sofa,
		path: `${GRAVEWOOD}/props/sofa.png`,
		width: 40,
		height: 16,
	},
	{
		name: ImageName.TeaTable,
		path: `${GRAVEWOOD}/props/tea_table.png`,
		width: 16,
		height: 16,
	},
	{
		name: ImageName.Vase,
		path: `${GRAVEWOOD}/props/vase_dead_flowers.png`,
		width: 16,
		height: 24,
	},
	{
		name: ImageName.DustSheetArmchair,
		path: `${GRAVEWOOD}/props/dust_sheet_armchair.png`,
		width: 24,
		height: 24,
	},
	{
		name: ImageName.BrokenChair,
		path: `${GRAVEWOOD}/props/broken_chair.png`,
		width: 24,
		height: 24,
	},
	{
		name: ImageName.Candelabra,
		path: `${GRAVEWOOD}/props/candelabra_anim.png`,
		width: 96,
		height: 24,
	},
	{
		name: ImageName.WallSconce,
		path: `${GRAVEWOOD}/props/wall_sconce_anim.png`,
		width: 96,
		height: 16,
	},
	{
		name: ImageName.Portrait,
		path: `${GRAVEWOOD}/props/portrait_small.png`,
		width: 10,
		height: 12,
	},
];

/**
 * Sound assets loaded during game initialization.
 *
 * @type {readonly SoundDefinition[]}
 */
export const soundDefinitions = [
	{
		name: SoundName.TitleMusic,
		path: "./assets/sounds/Ambient Horror Track 01/ambient_horror_track01.ogg",
		volume: 0.5,
	},
	{
		name: SoundName.PlayMusic,
		path: "./assets/sounds/Creepy_Ambient_Loop/creepyloop.ogg",
		volume: 0.4,
	},
	{ name: SoundName.MenuMove, path: `${RPG_AUDIO}/bookFlip1.ogg`, volume: 0.6 },
	{
		name: SoundName.MenuSelect,
		path: `${RPG_AUDIO}/metalClick.ogg`,
		volume: 0.7,
	},
	{ name: SoundName.Capture, path: `${RPG_AUDIO}/metalLatch.ogg`, volume: 0.8 },
	{
		name: SoundName.PlayerHurt,
		path: `${RPG_AUDIO}/doorClose_4.ogg`,
		volume: 0.8,
	},
];

/**
 * The looping music tracks. Music.play() compares tracks by reference, so
 * every state uses these same objects.
 */
export const MusicTracks = {
	Title: { sound: SoundName.TitleMusic },
	Play: { sound: SoundName.PlayMusic },
};
