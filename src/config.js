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
// Seconds a diagonal must be half-released before the flashlight turns
// straight. Players never let go of both keys on the same frame, so without this
// the beam snapped off every diagonal the moment they stopped walking.
export const AIM_RELEASE_GRACE = 0.1;

// Flashlight tuning. Angles are in radians.
export const FLASHLIGHT_RANGE = 120;
// Half the cone's width: 0.44 rad is a cone about 50 degrees across.
export const FLASHLIGHT_HALF_WIDTH = 0.44;
// More rays give the cone a smoother edge.
export const FLASHLIGHT_RAY_COUNT = 48;
// How fast the beam turns toward where the player faces, in radians per second.
export const FLASHLIGHT_TURN_SPEED = 9;
// Pixels a ray moves forward between wall checks.
export const FLASHLIGHT_RAY_STEP = 2;
// Pixels a ray keeps going into a wall after hitting it, so the wall's edge
// is lit. Less than the thinnest wall, so light never leaks through.
export const WALL_GLOW_DEPTH = 6;
// Radius of the faint glow that lets the player see their own sprite.
export const SELF_GLOW_RADIUS = 22;

// How dark the mansion is outside the beam: 1 is pitch black, 0 is no darkness.
export const DARKNESS_OPACITY = 0.85;

// Atmosphere.
// Seconds between footsteps while walking.
export const FOOTSTEP_INTERVAL = 0.36;
// Shortest and longest wait, in seconds, between haunted-house noises.
export const AMBIENT_MIN_GAP = 8;
export const AMBIENT_MAX_GAP = 20;
// Shortest and longest wait, in seconds, between distant ghost moans.
export const MOAN_MIN_GAP = 10;
export const MOAN_MAX_GAP = 22;
// Shortest and longest wait between flashlight flickers, and how long one lasts.
export const FLICKER_MIN_GAP = 4;
export const FLICKER_MAX_GAP = 10;
export const FLICKER_DURATION = 0.3;
// How far a candle's light reaches, in pixels.
export const CANDLE_GLOW_RADIUS = 20;

// Ghost tuning.
export const GHOST_SPEED = 22;
// Shortest and longest time, in seconds, a ghost drifts before turning.
export const GHOST_MIN_TURN_TIME = 1.5;
export const GHOST_MAX_TURN_TIME = 3;

// How fast a ShyGhost flees the beam. Slower than the player (70), so a
// player who keeps chasing it can still hold the beam on it.
export const GHOST_FLEE_SPEED = 40;
// Seconds a ShyGhost keeps fleeing after the beam leaves it.
export const SHY_CALM_TIME = 2;
// Shortest and longest time, in seconds, the beam must stay on a ShyGhost
// before it vanishes. Random, so the player can't count it.
export const SHY_VANISH_MIN_DELAY = 0.8;
export const SHY_VANISH_MAX_DELAY = 1.8;
// Seconds a ShyGhost stays invisible (the beam can't find it).
export const SHY_VANISH_TIME = 1.5;
// Seconds after reappearing before it can vanish again.
export const SHY_VANISH_COOLDOWN = 4;
// How fast it flees while invisible, to slip away before it reappears.
export const SHY_VANISHED_SPEED = 60;
// How close, in pixels, the player must be for the HunterGhost to chase them.
// The camera shows 320 x 180, so she starts hunting about when she's on screen.
export const HUNTER_CHASE_RANGE = 120;
// How fast the HunterGhost moves. Faster than the other ghosts (22), slower
// than the player (70), so the player can always run away.
export const HUNTER_SPEED = 34;

// How fast a ghost fades in when the beam finds it, and out when it leaves,
// in full fades per second.
export const GHOST_FADE_IN_SPEED = 6;
export const GHOST_FADE_OUT_SPEED = 3;

// Capturing.
// Seconds the beam must stay on a ghost to capture it.
export const CAPTURE_TIME = 4;
// How fast capture progress drains once the beam slips off, as a fraction of
// the fill speed. Below 1, so a moment off the ghost doesn't reset it.
export const CAPTURE_DECAY = 0.5;
// Shortest wait, in seconds, between two ghost cries, so they never overlap
// (each clip is 3-5 s long).
export const GHOST_CRY_COOLDOWN = 4;
// How many particles burst out of a captured ghost.
export const CAPTURE_PARTICLES = 24;

// Danger.
// Seconds between heartbeats when only one heart is left.
export const HEARTBEAT_INTERVAL = 1.1;
// Screen shake when a ghost touches the player: seconds, then pixels.
export const HIT_SHAKE_DURATION = 0.35;
export const HIT_SHAKE_MAGNITUDE = 4;
