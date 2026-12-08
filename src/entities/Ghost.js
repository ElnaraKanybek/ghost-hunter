import Animation from "@lib/Animation.js";
import Sprite from "@lib/Sprite.js";
import Vector from "@lib/Vector.js";
import {
	CAPTURE_DECAY,
	CAPTURE_TIME,
	GHOST_FADE_IN_SPEED,
	GHOST_FADE_OUT_SPEED,
	GHOST_MAX_TURN_TIME,
	GHOST_MIN_TURN_TIME,
	GHOST_SPEED,
} from "@src/config.js";
import { ImageName } from "@src/enums.js";
import { randomBetween } from "@src/random.js";
import TileMap from "@src/systems/TileMap.js";
import Actor from "./Actor.js";

const FRAME_COUNT = 6;

/** Row of the light grey ghost on the 11-colour ghost sheet. */
const GHOST_ROW = 2;

/**
 * A ghost haunting the mansion. Every ghost type will extend this class.
 *
 * For the vertical slice every ghost just drifts in a random direction. In
 * feature/ghost-behaviours the drift moves into GhostWanderState, and the
 * subclasses (WispGhost, HunterGhost, ShyGhost) choose which states they use.
 *
 * Ghosts are only visible in the flashlight beam: they fade in when it
 * finds them and fade out when it leaves. Holding the beam on one for
 * CAPTURE_TIME seconds captures it.
 */
export default class Ghost extends Actor {
	/** Whether the flashlight beam is on this ghost this frame. */
	isLit = false;

	/** How visible the ghost is, from 0 (hidden) to 1 (fully shown). */
	visibility = 0;

	/** Seconds of beam collected so far, from 0 to CAPTURE_TIME. */
	captureProgress = 0;

	/** Direction it drifts in, in radians. */
	heading = randomBetween(0, Math.PI * 2);

	/** Seconds until it picks a new heading. */
	turnTimer = 0;

	/** Seconds alive, for the floating bob. */
	elapsed = randomBetween(0, 10);

	/**
	 * @param {GameServices} services Game services.
	 * @param {TileMap} map Map the ghost floats in.
	 * @param {Point} tile Top-left of the starting tile, in pixels.
	 */
	constructor(services, map, tile) {
		// The 32 x 32 sprite is centred on its tile, and its 16 x 18 body
		// starts inside it.
		super(map, tile.x - 8, tile.y - 8);
		this.hurtboxOffset = new Vector(8, 8);
		this.hurtboxDimensions = new Vector(16, 18);

		const sheet = services.images.get(ImageName.Ghosts);
		const { x: width, y: height } = this.dimensions;
		const frames = Array.from(
			{ length: FRAME_COUNT },
			(_, col) =>
				new Sprite(sheet, col * width, GHOST_ROW * height, width, height),
		);
		this.animation = new Animation(frames, 0.15);
	}

	/**
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	update(dt) {
		this.elapsed += dt;
		this.animation.update(dt);
		this.updateVisibility(dt);
		this.updateCapture(dt);
		this.drift(dt);
	}

	/**
	 * Fills capture progress while lit and drains it slowly while not, so the
	 * beam slipping off a moving ghost for a moment doesn't reset it.
	 *
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	updateCapture(dt) {
		this.captureProgress = this.isLit
			? Math.min(CAPTURE_TIME, this.captureProgress + dt)
			: Math.max(0, this.captureProgress - dt * CAPTURE_DECAY);
	}

	/** @returns {number} Capture progress from 0 to 1. */
	get captureFraction() {
		return this.captureProgress / CAPTURE_TIME;
	}

	/** @returns {boolean} Whether the beam has been held on it long enough. */
	get isCaptured() {
		return this.captureProgress >= CAPTURE_TIME;
	}

	/**
	 * Fades in while the beam is on the ghost and out once it leaves. Fading
	 * in faster than out means a ghost you just found doesn't vanish if the
	 * beam slips off it for a moment.
	 *
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	updateVisibility(dt) {
		this.visibility = this.isLit
			? Math.min(1, this.visibility + GHOST_FADE_IN_SPEED * dt)
			: Math.max(0, this.visibility - GHOST_FADE_OUT_SPEED * dt);
	}

	/**
	 * Floats in one direction, picking a new random one every few seconds or
	 * whenever it bumps into something. A placeholder until the wander, chase
	 * and flee states exist.
	 *
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	drift(dt) {
		this.turnTimer -= dt;

		if (this.turnTimer <= 0) {
			this.heading = randomBetween(0, Math.PI * 2);
			this.turnTimer = randomBetween(GHOST_MIN_TURN_TIME, GHOST_MAX_TURN_TIME);
		}

		const wasBlocked = this.move(
			Math.cos(this.heading) * GHOST_SPEED * dt,
			Math.sin(this.heading) * GHOST_SPEED * dt,
		);

		if (wasBlocked) {
			// Turn roughly around, with some randomness so it doesn't ping-pong.
			this.heading += Math.PI + randomBetween(-0.5, 0.5);
		}
	}

	/**
	 * Draws the ghost bobbing up and down, see-through, and only as visible
	 * as the beam allows. A lit ghost trembles, and the closer it is to being
	 * captured, the harder it trembles and the brighter it glows.
	 *
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @returns {void}
	 */
	render(context) {
		if (this.visibility <= 0) {
			return;
		}

		const bob = Math.sin(this.elapsed * 3) * 2;
		const shake = 1 + this.captureFraction * 2;
		const tremble = this.isLit ? Math.round(randomBetween(-shake, shake)) : 0;
		const frame = this.animation.getCurrentFrame();
		const x = Math.round(this.position.x + tremble);
		const y = Math.round(this.position.y + bob);

		context.save();
		context.globalAlpha = 0.85 * this.visibility;
		frame.render(context, x, y);

		// Drawing the sprite again with "lighter" adds its colours on top,
		// which makes it glow. The glow grows with capture progress.
		if (this.captureFraction > 0) {
			context.globalCompositeOperation = "lighter";
			context.globalAlpha = 0.6 * this.captureFraction * this.visibility;
			frame.render(context, x, y);
		}
		context.restore();
	}
}
