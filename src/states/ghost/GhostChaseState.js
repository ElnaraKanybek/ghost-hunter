import Vector from "@lib/Vector.js";
import { TILE_SIZE } from "@src/config.js";
import GhostState from "./GhostState.js";

/**
 * Turns tried when the way to the next path step is blocked by furniture,
 * in radians: straight first, then up to about 90° to either side.
 */
const CHASE_TURNS = [0, 0.5, -0.5, 1, -1, 1.6, -1.6];

/** How close to the beam's middle, in radians, counts as "in its way" (beam half-width is 0.44). */
const BEAM_MARGIN = 0.7;

/** How far off course, in radians (about 55°), she swings to come in from the side. */
const SWING = 0.95;

/** Within this many pixels she stops swinging around the beam and lunges. */
const LUNGE_RANGE = 48;

/** Seconds between path searches, so it doesn't search every frame. */
const REPATH_TIME = 0.25;

/** Most grid points one search may visit, so a far-away player can't stall a frame. */
const MAX_SEARCH = 900;

/** The 4 grid steps a path can take. */
const STEPS = [
	[1, 0],
	[-1, 0],
	[0, 1],
	[0, -1],
];

/**
 * Hunts the player through the mansion. Every REPATH_TIME seconds it runs a
 * breadth-first search over the map's corner grid (16 px apart) to find the
 * shortest way to the player around walls and furniture, then glides toward
 * the next point on that path. Uses the ghost's own speed, so each ghost
 * type sets how fast it hunts.
 */
export default class GhostChaseState extends GhostState {
	/** Direction it's moving in, in radians. */
	heading = 0;

	/** Seconds until it searches for a path again. */
	repathTimer = 0;

	/**
	 * @param {unknown} props Transition data.
	 * @returns {void}
	 */
	enter(props) {
		super.enter(props);
		// 0 searches on the first update.
		this.repathTimer = 0;
	}

	/**
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	update(dt) {
		this.repathTimer -= dt;

		if (this.repathTimer <= 0) {
			this.pickHeading();
		}

		// Ran into something anyway: search again right away.
		if (this.moveAlong(this.heading, dt)) {
			this.pickHeading();
		}
	}

	/**
	 * Heads for the next point on the path to the player. With no path (the
	 * player is too far away to search), it heads straight at them instead.
	 *
	 * @returns {void}
	 */
	pickHeading() {
		const next = this.findNextStep();
		const { center } = this.ghost;
		const goal = next
			? Math.atan2(next.y - center.y, next.x - center.x)
			: this.angleToPlayer();

		this.heading = this.findOpenHeading(this.avoidBeam(goal), CHASE_TURNS);
		this.repathTimer = REPATH_TIME;
	}

	/**
	 * When the flashlight points her way, bends her path to come in from
	 * the side instead of walking straight down the beam. Ghosts that don't
	 * mind the beam ignore this.
	 *
	 * @param {number} goal Direction she wants to go, in radians.
	 * @returns {number} Direction to go, in radians.
	 */
	avoidBeam(goal) {
		if (!this.ghost.avoidsBeam || this.distanceToPlayer() < LUNGE_RANGE) {
			return goal;
		}

		const fromPlayer = this.angleToPlayer() + Math.PI;
		const offset = Math.atan2(
			Math.sin(fromPlayer - this.ghost.player.aimAngle),
			Math.cos(fromPlayer - this.ghost.player.aimAngle),
		);

		if (Math.abs(offset) > BEAM_MARGIN) {
			return goal;
		}

		// Swing out toward the nearer edge of the beam.
		const side = offset >= 0 ? 1 : -1;
		return goal - side * SWING;
	}

	/** @returns {number} Pixels from the ghost's centre to the player's. */
	distanceToPlayer() {
		const ghost = this.ghost.center;
		const player = this.ghost.player.center;

		return Math.hypot(player.x - ghost.x, player.y - ghost.y);
	}

	/**
	 * Breadth-first search from the ghost's grid point to the player's. Each
	 * point it visits is one the ghost's whole body fits on, so the path never
	 * squeezes through a gap the ghost couldn't pass.
	 *
	 * @returns {Point | null} The next point to move to, or null if none was found.
	 */
	findNextStep() {
		const start = toGridPoint(this.ghost.center);
		const goal = toGridPoint(this.ghost.player.center);
		const startKey = keyOf(start);
		const goalKey = keyOf(goal);

		/** @type {Map<string, string | null>} Each visited point and the one before it. */
		const cameFrom = new Map([[startKey, null]]);
		const queue = [start];

		while (queue.length > 0 && cameFrom.size < MAX_SEARCH) {
			const point = /** @type {Point} */ (queue.shift());

			for (const [dx, dy] of STEPS) {
				const next = { x: point.x + dx, y: point.y + dy };
				const key = keyOf(next);

				if (cameFrom.has(key)) {
					continue;
				}

				// The player's own point always counts, even if the ghost
				// wouldn't fit there exactly.
				if (key !== goalKey && !this.fitsAt(next)) {
					continue;
				}

				cameFrom.set(key, keyOf(point));

				if (key === goalKey) {
					return firstStep(cameFrom, goalKey, startKey);
				}
				queue.push(next);
			}
		}

		return null;
	}

	/**
	 * @param {Point} point Grid point (column, row of a map corner).
	 * @returns {boolean} Whether the ghost's body fits centred on that point.
	 */
	fitsAt(point) {
		const ghost = this.ghost;
		const position = new Vector(
			point.x * TILE_SIZE -
				ghost.hurtboxOffset.x -
				ghost.hurtboxDimensions.x / 2,
			point.y * TILE_SIZE -
				ghost.hurtboxOffset.y -
				ghost.hurtboxDimensions.y / 2,
		);

		return ghost.canOccupy(position);
	}
}

/**
 * @param {Point} pixel A point in pixels.
 * @returns {Point} The nearest map corner, as column and row.
 */
function toGridPoint(pixel) {
	return {
		x: Math.round(pixel.x / TILE_SIZE),
		y: Math.round(pixel.y / TILE_SIZE),
	};
}

/**
 * @param {Point} point Grid point.
 * @returns {string} Key for the visited map, like "12,7".
 */
function keyOf(point) {
	return `${point.x},${point.y}`;
}

/**
 * Walks the path back from the goal to find the step right after the start.
 *
 * @param {Map<string, string | null>} cameFrom Each visited point and the one before it.
 * @param {string} goalKey Where the path ends.
 * @param {string} startKey Where the path starts.
 * @returns {Point} That step's centre, in pixels.
 */
function firstStep(cameFrom, goalKey, startKey) {
	let key = goalKey;

	while (cameFrom.get(key) !== startKey && cameFrom.get(key) !== null) {
		key = /** @type {string} */ (cameFrom.get(key));
	}

	const [col, row] = key.split(",").map(Number);
	return { x: col * TILE_SIZE, y: row * TILE_SIZE };
}
