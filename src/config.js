// The fixed logical resolution of the game. 40 x 22 tiles of 16 px fit inside it.
export const CANVAS_WIDTH = 640;
export const CANVAS_HEIGHT = 360;

// The mansion is pixel art, so sprites stay crisp when the canvas scales.
export const PIXEL_ART = true;

// Press this key in game to show or hide the debug panel.
export const DEBUG_TOGGLE_KEY = "Q";

// Width and height of one map tile in pixels.
export const TILE_SIZE = 16;

// How many screen pixels one world pixel takes. 2 shows 20 x 11 tiles at a time.
export const CAMERA_ZOOM = 2;

// Player tuning.
export const PLAYER_SPEED = 70;
export const PLAYER_MAX_HEALTH = 3;

// Seconds the player can't be hurt again after a hit, and how fast they blink.
export const PLAYER_DAMAGE_COOLDOWN = 1.2;
export const PLAYER_BLINK_INTERVAL = 0.1;
