// Stable keys shared by states, asset manifests, and game services.

export const StateName = {
	TitleScreen: "title-screen",
	Instructions: "instructions",
	Warning: "warning",
	Play: "play",
	Win: "win",
	GameOver: "game-over",
};

// The family names fonts are registered under, used in context.font.
export const FontName = {
	Hud: "PressStart2P",
	// A system serif for the menus and screen text, matching the wireframe.
	// Not loaded from a file, so it needs no entry in fontDefinitions.
	Menu: "Georgia, serif",
};

export const ImageName = {
	TitleBackground: "title-background",
	InstructionsMove: "instructions-move",
	InstructionsFind: "instructions-find",
	InstructionsCapture: "instructions-capture",
	InstructionsShy: "instructions-shy",
	InstructionsDanger: "instructions-danger",
	GameOverBackground: "game-over-background",
	WinBackground: "win-background",
	PlayerWalk: "player-walk",
	PlayerIdle: "player-idle",
	PlayerDeath: "player-death",
	Ghosts: "ghosts",
	GhostMaid: "ghost-maid",
	Parquet: "parquet",
	ManorWall: "manor-wall",
	WallFeatures: "wall-features",
	Rug: "rug",
	// Prop images use their name from props.json, so a prop finds its image
	// with images.get(placement.name).
	Armchair: "armchair",
	Sofa: "sofa",
	TeaTable: "tea_table",
	Vase: "vase_dead_flowers",
	DustSheetArmchair: "dust_sheet_armchair",
	BrokenChair: "broken_chair",
	Candelabra: "candelabra_anim",
	WallSconce: "wall_sconce_anim",
	Portrait: "portrait_small",
};

export const SoundName = {
	TitleMusic: "title-music",
	PlayMusic: "play-music",
	PlayMusic2: "play-music-2",
	WinMusic: "win-music",
	MenuMove: "menu-move",
	MenuSelect: "menu-select",
	GhostVanish: "ghost-vanish",
	GhostLaugh1: "ghost-laugh-1",
	GhostLaugh2: "ghost-laugh-2",
	Heartbeat: "heartbeat",
	PlayerHurt: "player-hurt",
	PlayerDeath: "player-death",
	FlashlightFlicker: "flashlight-flicker",
	GhostCry1: "ghost-cry-1",
	GhostCry2: "ghost-cry-2",
	GhostCry3: "ghost-cry-3",
	GhostCry4: "ghost-cry-4",
	GhostMoan1: "ghost-moan-1",
	GhostMoan2: "ghost-moan-2",
	GhostMoan3: "ghost-moan-3",
	GhostMoan4: "ghost-moan-4",
	GhostMoan5: "ghost-moan-5",
	FloorCreak1: "floor-creak-1",
	FloorCreak2: "floor-creak-2",
	FloorCreak3: "floor-creak-3",
	DistantDoorClose: "distant-door-close",
	DistantDoorOpen: "distant-door-open",
	MaidAlert1: "maid-alert-1",
	MaidAlert2: "maid-alert-2",
	MaidAlert3: "maid-alert-3",
	MaidWail: "maid-wail",
	MaidChaseLoop: "maid-chase-loop",
	MaidLullaby: "maid-lullaby",
	MaidDodge1: "maid-dodge-1",
	MaidDodge2: "maid-dodge-2",
	MaidDodge3: "maid-dodge-3",
	MaidTired1: "maid-tired-1",
	MaidTired2: "maid-tired-2",
	MaidNearby1: "maid-nearby-1",
	MaidNearby2: "maid-nearby-2",
	MaidCaptured: "maid-captured",
};

/**
 * The four ways the player sprite can face.
 *
 * @type {Directions}
 */
export const Direction = {
	Down: "down",
	Up: "up",
	Right: "right",
	Left: "left",
};

/** @type {PlayerStates} */
export const PlayerStateName = {
	Idle: "idle",
	Walk: "walk",
	Dead: "dead",
};

/**
 * The kinds of ghost a level can place: wisps drift and are easy to catch,
 * shy ghosts flee the player, and the hunter (the ghost maid) chases them.
 *
 * @type {GhostTypes}
 */
export const GhostType = {
	Wisp: "wisp",
	Shy: "shy",
	Hunter: "hunter",
};

/** @type {GhostStates} */
export const GhostStateName = {
	Wander: "wander",
	Flee: "flee",
	Chase: "chase",
	Evade: "evade",
	Captured: "captured",
};

// One character per corner point in a level layout.
export const TileSymbol = {
	Wall: "#",
	Floor: ".",
	Rug: "r",
};
