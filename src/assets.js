// Central manifest passed to Game while it constructs image, font, and sound services.

import { FontName, ImageName, SoundName } from "./enums.js";

const GRAVEWOOD = "./assets/images/GravewoodManor_Lite/PNG/16";
const PLAYER = "./assets/images/Apocalypse Character Pack/Player";
const RPG_AUDIO = "./assets/sounds/kenney_rpg-audio/Audio";
const SCI_FI_AUDIO = "./assets/sounds/kenney_sci-fi-sounds/Audio";
const GHOST_VOICES = "./assets/sounds/Ghost and Lich Voice Pack";
const GHOST_MOANS = "./assets/sounds/qubodup-GhostMoans/mp3";
const MAID_VOICE = "./assets/sounds/AlesiaDavina";
const MAID_EXTRA = "./assets/sounds/maid-extra";

/**
 * Font assets loaded during game initialization.
 *
 * @type {readonly FontDefinition[]}
 */
export const fontDefinitions = [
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
	// The instructions pages. The shy ghost page (instructions-5.png) was
	// added last, but it's shown before the danger page.
	{
		name: ImageName.InstructionsMove,
		path: "./assets/images/instructions-1.png",
		width: 1672,
		height: 941,
	},
	{
		name: ImageName.InstructionsFind,
		path: "./assets/images/instructions-2.png",
		width: 1672,
		height: 941,
	},
	{
		name: ImageName.InstructionsCapture,
		path: "./assets/images/instructions-3.png",
		width: 1672,
		height: 941,
	},
	{
		name: ImageName.InstructionsShy,
		path: "./assets/images/instructions-5.png",
		width: 1672,
		height: 941,
	},
	{
		name: ImageName.InstructionsDanger,
		path: "./assets/images/instructions-4.png",
		width: 1672,
		height: 941,
	},
	{
		name: ImageName.GameOverBackground,
		path: "./assets/images/game-over.jpg",
		width: 1344,
		height: 756,
	},
	{
		name: ImageName.WinBackground,
		path: "./assets/images/win.jpg",
		width: 1344,
		height: 756,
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
		name: ImageName.PlayerDeath,
		path: `${PLAYER}/Death.png`,
		width: 160,
		height: 128,
	},
	{
		name: ImageName.Ghosts,
		path: "./assets/images/monster-ghost-11variations.png",
		width: 192,
		height: 352,
	},
	{
		// 8 rows (one per direction) of 8 floating frames, 28 x 28 each.
		name: ImageName.GhostMaid,
		path: `${GRAVEWOOD}/enemies/ghost_maid/move_sheet.png`,
		width: 224,
		height: 224,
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

/** The 10 footstep recordings. One is picked at random for each step. */
export const FOOTSTEP_SOUNDS = Array.from(
	{ length: 10 },
	(_, index) => `footstep-${index}`,
);

/** A ghost's cries when the beam catches it. One plays at random. */
export const GHOST_CRY_SOUNDS = [
	SoundName.GhostCry1,
	SoundName.GhostCry2,
	SoundName.GhostCry3,
	SoundName.GhostCry4,
];

/** A ghost laughing when it touches you. One plays at random. */
export const GHOST_LAUGH_SOUNDS = [
	SoundName.GhostLaugh1,
	SoundName.GhostLaugh2,
];

/** Ghosts moaning in the distance while you play. One plays at random. */
export const GHOST_MOAN_SOUNDS = [
	SoundName.GhostMoan1,
	SoundName.GhostMoan2,
	SoundName.GhostMoan3,
	SoundName.GhostMoan4,
	SoundName.GhostMoan5,
];

/** The noises the mansion makes now and then while you play. */
export const AMBIENT_SOUNDS = [
	SoundName.FloorCreak1,
	SoundName.FloorCreak2,
	SoundName.FloorCreak3,
	SoundName.DistantDoorClose,
	SoundName.DistantDoorOpen,
];

/** The ghost maid noticing the player and starting to hunt them. */
export const MAID_ALERT_SOUNDS = [
	SoundName.MaidAlert1,
	SoundName.MaidAlert2,
	SoundName.MaidAlert3,
];

/** The ghost maid wailing when she catches the player. */
export const MAID_HIT_SOUNDS = [SoundName.MaidWail];

/** The ghost maid, annoyed, slipping out of the beam. */
export const MAID_DODGE_SOUNDS = [
	SoundName.MaidDodge1,
	SoundName.MaidDodge2,
	SoundName.MaidDodge3,
];

/** The ghost maid howling when she's too tired to dodge. */
export const MAID_TIRED_SOUNDS = [SoundName.MaidTired1, SoundName.MaidTired2];

/** The ghost maid murmuring nearby while she drifts, unseen. */
export const MAID_NEARBY_SOUNDS = [
	SoundName.MaidNearby1,
	SoundName.MaidNearby2,
];

/** Every line the ghost maid can say, so a new one can cut off the last. */
export const MAID_VOICE_SOUNDS = [
	...MAID_ALERT_SOUNDS,
	...MAID_HIT_SOUNDS,
	...MAID_DODGE_SOUNDS,
	...MAID_TIRED_SOUNDS,
	...MAID_NEARBY_SOUNDS,
	SoundName.MaidCaptured,
];

/**
 * Sound assets loaded during game initialization.
 *
 * @type {readonly SoundDefinition[]}
 */
export const soundDefinitions = [
	// The music files aren't equally loud: the title track measures
	// -19.9 LUFS and creepyloop-v2 -21.3 LUFS (creepyloop.ogg was -27.9, much
	// too quiet). The play loops get a little more volume so they sound the
	// same as the title. Dark Ambience Loop was turned down to -21.3 LUFS
	// when converted to .ogg, so both play loops share one volume.
	{
		name: SoundName.TitleMusic,
		path: "./assets/sounds/Ambient Horror Track 01/ambient_horror_track01.ogg",
		volume: 0.4,
	},
	// The calm loop behind the win screen. It measures -14.0 LUFS, about 6 dB
	// louder than the title track, so it gets half the volume.
	{
		name: SoundName.WinMusic,
		path: "./assets/sounds/Cathedral_In_The_Forest/forest_2.ogg",
		volume: 0.2,
	},
	{
		name: SoundName.PlayMusic,
		path: "./assets/sounds/Creepy_Ambient_Loop/creepyloop-v2.ogg",
		volume: 0.45,
	},
	{
		name: SoundName.PlayMusic2,
		path: "./assets/sounds/Dark_Ambience_Loop/dark-ambience-loop.ogg",
		volume: 0.45,
	},
	{ name: SoundName.MenuMove, path: `${RPG_AUDIO}/bookFlip1.ogg`, volume: 0.6 },
	{
		name: SoundName.MenuSelect,
		path: `${RPG_AUDIO}/metalClick.ogg`,
		volume: 0.7,
	},
	// A captured ghost's dying wail (Ogrebane, "Ghost"). A loud file
	// (-11.7 LUFS), so it plays quietly.
	{
		name: SoundName.GhostVanish,
		path: "./assets/sounds/ghost.wav",
		volume: 0.35,
	},
	{
		name: SoundName.PlayerHurt,
		path: `${RPG_AUDIO}/doorClose_4.ogg`,
		volume: 0.8,
	},
	// A strings sting when the last heart goes. It swells for about 1.5 s and
	// rings out over the game over screen (7.5 s). It measures -13.7 LUFS, so
	// it plays a little quieter.
	{
		name: SoundName.PlayerDeath,
		path: "./assets/sounds/horror-stings/abyss.ogg",
		volume: 0.45,
	},
	// A short electric buzz for the dying bulb. The file is much louder than
	// the music (-11 vs -21 LUFS), so it plays quietly.
	{
		name: SoundName.FlashlightFlicker,
		path: `${SCI_FI_AUDIO}/forceField_000.ogg`,
		volume: 0.2,
	},
	// A ghost crying out when the beam catches it (Ghost and Lich Voice Pack).
	// These 4 clips are the ones that rise and fall like a cry; the pack's
	// clips are only numbered, so I picked them by their volume shape.
	...[1, 2, 11, 13].map((clip, index) => ({
		name: GHOST_CRY_SOUNDS[index],
		path: `${GHOST_VOICES}/output (${clip}).wav`,
		volume: 0.3,
	})),
	// A ghost laughing at you when it touches you. Clips 9 and 10 of the voice
	// pack pulse in regular bursts, like laughter.
	{
		name: SoundName.GhostLaugh1,
		path: `${GHOST_VOICES}/output (9).wav`,
		volume: 0.35,
	},
	{
		name: SoundName.GhostLaugh2,
		path: `${GHOST_VOICES}/output (10).wav`,
		volume: 0.35,
	},
	// A low thump, repeated like a heartbeat when only one heart is left.
	{
		name: SoundName.Heartbeat,
		path: `${SCI_FI_AUDIO}/lowFrequency_explosion_001.ogg`,
		volume: 0.3,
	},
	// Ghosts moaning somewhere in the mansion (qubodup, Ghost Moans). Quiet,
	// so they sound far away.
	...GHOST_MOAN_SOUNDS.map((name, index) => ({
		name,
		path: `${GHOST_MOANS}/qubodup-GhostMoan0${index + 1}.mp3`,
		volume: 0.2,
	})),
	// Haunted-house noises. The doors are quiet so they sound far away.
	{
		name: SoundName.FloorCreak1,
		path: `${RPG_AUDIO}/creak1.ogg`,
		volume: 0.35,
	},
	{
		name: SoundName.FloorCreak2,
		path: `${RPG_AUDIO}/creak2.ogg`,
		volume: 0.35,
	},
	{
		name: SoundName.FloorCreak3,
		path: `${RPG_AUDIO}/creak3.ogg`,
		volume: 0.35,
	},
	{
		name: SoundName.DistantDoorClose,
		path: `${RPG_AUDIO}/doorClose_2.ogg`,
		volume: 0.18,
	},
	{
		name: SoundName.DistantDoorOpen,
		path: `${RPG_AUDIO}/doorOpen_1.ogg`,
		volume: 0.15,
	},
	// The ghost maid's voice (AlesiaDavina). Each clip was trimmed to its
	// sound, faded out and levelled to -16 LUFS, about as loud as the ghost
	// cries (-16.3), then converted to .ogg. The murmurs are quieter, since
	// she's supposed to be heard somewhere nearby, not in your ear.
	...MAID_ALERT_SOUNDS.map((name) => ({
		name,
		path: `${MAID_VOICE}/${name}.ogg`,
		volume: 0.32,
	})),
	{
		name: SoundName.MaidWail,
		path: `${MAID_VOICE}/maid-wail.ogg`,
		volume: 0.4,
	},
	// A steady 6 s stretch of Fupi's "Scary High-pitched Ghost" (6.6 s to
	// 12.6 s of a 23 s build-up), looped while she chases you. It measures
	// -18 LUFS, a little quieter than her lines, so it gets a bit more volume.
	{
		name: SoundName.MaidChaseLoop,
		path: `${MAID_EXTRA}/maid-chase-loop.ogg`,
		volume: 0.3,
		loop: true,
	},
	// InspectorJ's "Creepy Lullaby, A", looped quietly while she's close but
	// not chasing you.
	{
		name: SoundName.MaidLullaby,
		path: `${MAID_EXTRA}/maid-lullaby.ogg`,
		volume: 0.15,
		loop: true,
	},
	...MAID_DODGE_SOUNDS.map((name) => ({
		name,
		path: `${MAID_VOICE}/${name}.ogg`,
		volume: 0.3,
	})),
	...MAID_TIRED_SOUNDS.map((name) => ({
		name,
		path: `${MAID_VOICE}/${name}.ogg`,
		volume: 0.3,
	})),
	...MAID_NEARBY_SOUNDS.map((name) => ({
		name,
		path: `${MAID_VOICE}/${name}.ogg`,
		volume: 0.16,
	})),
	{
		// Her death scream, made monstrous from the CC0 "Screams" pack: one
		// scream layered with itself slowed to 0.62x (deeper and longer) and a
		// second scream at 0.8x, soft-clipped for grit, with an echo tail.
		// It measures -11.8 LUFS, so it's the loudest thing a ghost does.
		name: SoundName.MaidCaptured,
		path: `${MAID_EXTRA}/maid-death.ogg`,
		volume: 0.4,
	},
	// footstep00.ogg to footstep09.ogg, named footstep-0 to footstep-9.
	...FOOTSTEP_SOUNDS.map((name, index) => ({
		name,
		path: `${RPG_AUDIO}/footstep0${index}.ogg`,
		volume: 0.25,
	})),
];

/**
 * The looping music tracks. Music.play() compares tracks by reference, so
 * every state uses these same objects.
 */
export const MusicTracks = {
	Title: { sound: SoundName.TitleMusic },
	Play: { sound: SoundName.PlayMusic },
	Play2: { sound: SoundName.PlayMusic2 },
	Win: { sound: SoundName.WinMusic },
};

/** The background tracks a game picks from, one per game. */
export const PLAY_TRACKS = [
	MusicTracks.Play,

	MusicTracks.Play2,
];
