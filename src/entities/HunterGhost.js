import Animation from "@lib/Animation.js";
import Sprite from "@lib/Sprite.js";
import {
	HUNTER_CHASE_RANGE,
	HUNTER_DODGES,
	HUNTER_DRAW_SCALE,
	HUNTER_MIN_VISIBILITY,
	HUNTER_REACTION_TIME,
	HUNTER_SPEED,
	HUNTER_TIRED_TIME,
} from "@src/config.js";
import { GhostStateName, ImageName } from "@src/enums.js";
import TileMap from "@src/systems/TileMap.js";
import Ghost from "./Ghost.js";

/** Size of one frame on the ghost maid sheet. */
const FRAME_SIZE = 28;

/** Frames per direction on the ghost maid sheet. */
const FRAME_COUNT = 8;

/**
 * Sheet row for each of the 8 directions, in the order of
 * Math.round(angle / 45°): east, south-east, south, south-west, west,
 * north-west, north, north-east. (The sheet starts at south.)
 */
const ROW_FOR_DIRECTION = [2, 1, 0, 7, 6, 5, 4, 3];

/**
 * The ghost maid, the most dangerous ghost. She's faintly visible even in
 * the dark, so the player can see her coming. While the beam is off her and
 * the player is within HUNTER_CHASE_RANGE pixels, she chases them. When the
 * beam finds her, she notices after a moment and sidesteps out of it. After
 * a couple of dodges she's tired and can't dodge for a few seconds, and
 * that's the player's chance to hold the beam on her and capture her.
 */
export default class HunterGhost extends Ghost {
	/** Faster than other ghosts, but slower than the player (70). */
	speed = HUNTER_SPEED;

	/** @type {Animation[]} One floating animation per sheet row. */
	directionAnimations;

	/** Seconds the beam has been on her without a break. */
	litTime = 0;

	/** Dodges since she last rested; she tires out at HUNTER_DODGES. */
	dodges = 0;

	/** Seconds left tired, when she can't dodge. */
	tiredTimer = 0;

	/**
	 * Same as any ghost, but drawn with the Gravewood ghost maid sheet, which
	 * has a row for each of 8 directions.
	 *
	 * @param {GameServices} services Game services.
	 * @param {TileMap} map Map the ghost floats in.
	 * @param {Point} tile Top-left of the starting tile, in pixels.
	 * @param {Player} player The player.
	 */
	constructor(services, map, tile, player) {
		super(services, map, tile, player);

		const sheet = services.images.get(ImageName.GhostMaid);
		this.directionAnimations = Array.from({ length: 8 }, (_, row) => {
			const frames = Array.from(
				{ length: FRAME_COUNT },
				(_, col) =>
					new Sprite(
						sheet,
						col * FRAME_SIZE,
						row * FRAME_SIZE,
						FRAME_SIZE,
						FRAME_SIZE,
					),
			);
			return new Animation(frames, 1 / 8);
		});
		this.animation = this.directionAnimations[0];
	}

	/** @returns {number} She stays faintly visible, so the player sees her coming. */
	get minimumVisibility() {
		return HUNTER_MIN_VISIBILITY;
	}

	/** @returns {number} Her 28 x 28 frames are small, so she's drawn bigger. */
	get drawScale() {
		return HUNTER_DRAW_SCALE;
	}

	/**
	 * Her feet are at (14, 27) in each frame, so this lines her (scaled) feet
	 * up with the bottom middle of the hurtbox.
	 *
	 * @returns {Point} Offset in pixels.
	 */
	get drawOffset() {
		const hurtboxBottom = this.hurtboxOffset.y + this.hurtboxDimensions.y;
		const hurtboxMiddle = this.hurtboxOffset.x + this.hurtboxDimensions.x / 2;

		return {
			x: hurtboxMiddle - 14 * this.drawScale,
			y: hurtboxBottom - 27 * this.drawScale,
		};
	}

	/**
	 * Runs the normal ghost update, then turns her sprite to face the way she
	 * just moved.
	 *
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	update(dt) {
		this.updateStamina(dt);

		const before = { x: this.position.x, y: this.position.y };
		super.update(dt);
		this.faceMovement(this.position.x - before.x, this.position.y - before.y);
	}

	/**
	 * Picks the sheet row closest to the direction she moved in. Standing
	 * still keeps the last row.
	 *
	 * @param {number} dx Pixels moved on x this frame.
	 * @param {number} dy Pixels moved on y this frame.
	 * @returns {void}
	 */
	faceMovement(dx, dy) {
		if (Math.abs(dx) + Math.abs(dy) < 0.01) {
			return;
		}

		const eighth = Math.round(Math.atan2(dy, dx) / (Math.PI / 4));
		const row = ROW_FOR_DIRECTION[(eighth + 8) % 8];
		const animation = this.directionAnimations[row];

		if (animation !== this.animation) {
			// Keep the float cycle smooth when she turns.
			animation.currentFrame = this.animation.currentFrame;
			this.animation = animation;
		}
	}

	/**
	 * Tracks how long the beam has been on her and how tired she is. Each
	 * time she finishes dodging out of the beam counts as one dodge; after
	 * HUNTER_DODGES of them she's tired for HUNTER_TIRED_TIME seconds and
	 * can't dodge, then she's rested and starts counting again.
	 *
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	updateStamina(dt) {
		this.litTime = this.isLit ? this.litTime + dt : 0;

		if (this.tiredTimer > 0) {
			this.tiredTimer = Math.max(0, this.tiredTimer - dt);
			return;
		}

		// stateName is still last frame's state here, so this is the frame
		// right after a dodge ended.
		const finishedDodge =
			this.stateName === GhostStateName.Evade && !this.isLit;
		if (finishedDodge) {
			this.dodges++;
		}

		if (this.dodges >= HUNTER_DODGES) {
			this.dodges = 0;
			this.tiredTimer = HUNTER_TIRED_TIME;
		}
	}

	/** @returns {boolean} She comes at the player from outside the beam, unless she's tired. */
	get avoidsBeam() {
		return !this.isTired;
	}

	/** @returns {boolean} Whether she's too tired to dodge the beam. */
	get isTired() {
		return this.tiredTimer > 0;
	}

	/**
	 * In the beam she dodges out of it once she notices, unless she's tired.
	 * Out of the beam she chases the player when they're close.
	 *
	 * @returns {GhostStateNames} State to be in.
	 */
	chooseState() {
		if (this.isLit) {
			return this.litTime >= HUNTER_REACTION_TIME && !this.isTired
				? GhostStateName.Evade
				: GhostStateName.Wander;
		}

		return this.isPlayerInRange()
			? GhostStateName.Chase
			: GhostStateName.Wander;
	}

	/** @returns {boolean} Whether the player is close enough to hunt. */
	isPlayerInRange() {
		const ghost = this.center;
		const player = this.player.center;

		return (
			Math.hypot(player.x - ghost.x, player.y - ghost.y) <= HUNTER_CHASE_RANGE
		);
	}
}
