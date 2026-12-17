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
// Seconds per frame of the player falling down when they die.
export const PLAYER_DEATH_FRAME_TIME = 0.18;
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
// The camera shows 320 x 180, so she can start hunting from just off screen.
export const HUNTER_CHASE_RANGE = 140;
// How fast the HunterGhost moves. Much faster than the other ghosts (22) and
// close to the player (70): running only just gets away, lighting her is safer.
export const HUNTER_SPEED = 46;
// How much bigger the ghost maid is drawn than her 28 x 28 frames. With the
// camera's 2x zoom, 1.5 makes each of her pixels exactly 3 screen pixels.
export const HUNTER_DRAW_SCALE = 1.5;
// Seconds the beam must be on the HunterGhost before she notices and dodges
// out of it.
export const HUNTER_REACTION_TIME = 0.8;
// How many times she dodges out of the beam before she tires out.
export const HUNTER_DODGES = 2;
// Seconds she stays tired: she can't dodge, so this is the window to catch
// her. Longer than CAPTURE_TIME, so a steady beam always gets her.
export const HUNTER_TIRED_TIME = 6;
// How fast a ghost sidesteps out of the beam.
export const GHOST_EVADE_SPEED = 45;

/**
 * Seconds she keeps sidestepping after leaving the beam, so she clears its
 * edge instead of slipping in and out of it.
 */
export const HUNTER_EVADE_HOLD = 0.3;
// How visible the HunterGhost stays in the dark, from 0 to 1. Enough to see
// her coming, so the player can react, but she's only clear in the beam.
export const HUNTER_MIN_VISIBILITY = 0.35;
// Within this many pixels a chasing ghost stops going around the beam and
// lunges straight at the player.
export const GHOST_LUNGE_RANGE = 48;
// How close, in pixels, the maid must be for the player to hear her murmur
// and her lullaby.
export const HUNTER_NEARBY_RANGE = 220;
// Shortest and longest wait, in seconds, between her murmurs.
export const HUNTER_MURMUR_MIN_GAP = 6;
export const HUNTER_MURMUR_MAX_GAP = 11;
// Seconds after she speaks before a less important line can play, so her
// lines don't pile up. Dodging, tiring and lunging cut in anyway.
export const HUNTER_VOICE_COOLDOWN = 3;
// Seconds the maid backs off after taking a heart, so she can't take the
// next one the moment the player's invincibility ends.
export const HUNTER_HIT_COOLDOWN = 3;
// The red light the maid gives off, like the player's own glow but red, so
// she reads as dangerous. Colour as "r, g, b" for rgba().
export const HUNTER_GLOW_RADIUS = 30;
export const HUNTER_GLOW_COLOR = "220, 20, 30";
// How far, in pixels, the maid spawns from the player at least.
export const HUNTER_MIN_SPAWN_DISTANCE = 260;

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
export const CAPTURE_PARTICLES = 40;
// How many slow wisps float up out of a captured ghost, in its own colour.
export const CAPTURE_WISPS = 18;
// Screen shake when a ghost is captured: seconds, then pixels.
export const CAPTURE_SHAKE_DURATION = 0.2;
export const CAPTURE_SHAKE_MAGNITUDE = 2;

// Danger.
// Seconds between heartbeats when only one heart is left.
export const HEARTBEAT_INTERVAL = 1.1;
// Screen shake when a ghost touches the player: seconds, then pixels.
export const HIT_SHAKE_DURATION = 0.35;
export const HIT_SHAKE_MAGNITUDE = 4;
// Seconds the game keeps running after the player dies, so the fall is seen
// before the game over screen, and after the last ghost fades before the win
// screen.
export const LOSE_PAUSE = 2.5;
export const WIN_PAUSE = 1.5;

/** Seconds the headphones warning takes to fade in, and again to fade out. */
export const WARNING_FADE_TIME = 1;

/** Seconds the headphones warning stays fully shown. */
export const WARNING_HOLD_TIME = 3;
