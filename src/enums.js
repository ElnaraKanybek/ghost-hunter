// Stable keys shared by states, asset manifests, and game services.

export const StateName = {
	TitleScreen: "title-screen",
	Instructions: "instructions",
	Play: "play",
	Win: "win",
	GameOver: "game-over",
};

// The family names fonts are registered under, used in context.font.
export const FontName = {
	Title: "Creepster",
	Hud: "PressStart2P",
	// A system serif for the title menu, matching the wireframe. Not loaded
	// from a file, so it needs no entry in fontDefinitions.
	Menu: "Georgia, serif",
};

export const ImageName = {
	TitleBackground: "title-background",
	PlayerWalk: "player-walk",
	PlayerIdle: "player-idle",
	Ghosts: "ghosts",
	Parquet: "parquet",
	ManorWall: "manor-wall",
	Armchair: "armchair",
	Sofa: "sofa",
	TeaTable: "tea-table",
	Vase: "vase",
};

export const SoundName = {
	TitleMusic: "title-music",
	PlayMusic: "play-music",
	MenuMove: "menu-move",
	MenuSelect: "menu-select",
	Capture: "capture",
	PlayerHurt: "player-hurt",
};

// The four ways the player sprite can face.
export const Direction = {
	Down: "down",
	Up: "up",
	Right: "right",
	Left: "left",
};

// One character per tile in a level layout.
export const TileSymbol = {
	Wall: "#",
	Floor: ".",
	PlayerStart: "P",
	Ghost: "G",
	Armchair: "a",
	Sofa: "s",
	TeaTable: "t",
	Vase: "v",
};
