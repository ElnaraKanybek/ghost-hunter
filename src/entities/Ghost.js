import Animation from "@lib/Animation.js";
import Sprite from "@lib/Sprite.js";
import StateMachine from "@lib/StateMachine.js";
import Vector from "@lib/Vector.js";
import { GHOST_CRY_SOUNDS, GHOST_LAUGH_SOUNDS } from "@src/assets.js";
import {
	CAPTURE_DECAY,
	CAPTURE_TIME,
	GHOST_FADE_IN_SPEED,
	GHOST_FADE_OUT_SPEED,
	GHOST_FLEE_SPEED,
	GHOST_SPEED,
} from "@src/config.js";
import { GhostStateName, ImageName, SoundName } from "@src/enums.js";
import { randomBetween } from "@src/random.js";
import GhostCapturedState from "@src/states/ghost/GhostCapturedState.js";
import GhostChaseState from "@src/states/ghost/GhostChaseState.js";
import GhostEvadeState from "@src/states/ghost/GhostEvadeState.js";
import GhostFleeState from "@src/states/ghost/GhostFleeState.js";
import GhostWanderState from "@src/states/ghost/GhostWanderState.js";
import TileMap from "@src/systems/TileMap.js";
import Actor from "./Actor.js";

const FRAME_COUNT = 6;

/** Row of the light grey ghost on the 11-colour ghost sheet. */
const GREY_ROW = 2;

/**
 * A ghost haunting the mansion. Every ghost type will extend this class.
 *
 * How a ghost moves lives in its states (src/states/ghost/). Each frame the
 * ghost calls chooseState() and switches state if the answer changed. The
 * base ghost always wanders; subclasses override chooseState() to chase or
 * flee instead.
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

	/**
	 * Size and opacity once captured, from 1 down to 0 as it fades away.
	 * GhostCapturedState lowers it.
	 */
	captureFade = 1;

	/** Pixels per second. Subclasses can change it. */
	speed = GHOST_SPEED;

	/** @type {StateMachine} */
	stateMachine;

	/** @type {GhostStateNames} The state it is in now. */
	stateName = GhostStateName.Wander;

	/** Seconds alive, for the floating bob. */
	elapsed = randomBetween(0, 10);

	/** @type {Player} The player, so states can flee from (or chase) them. */
	player;

	/** @type {GameServices} For sounds a ghost type plays itself. */
	services;

	/**
	 * @param {GameServices} services Game services.
	 * @param {TileMap} map Map the ghost floats in.
	 * @param {Point} tile Top-left of the starting tile, in pixels.
	 * @param {Player} player The player.
	 */
	constructor(services, map, tile, player) {
		// The 32 x 32 sprite is centred on its tile, and its 16 x 18 body
		// starts inside it.
		super(map, tile.x - 8, tile.y - 8);
		this.hurtboxOffset = new Vector(8, 8);
		this.hurtboxDimensions = new Vector(16, 18);
		this.player = player;
		this.services = services;

		const sheet = services.images.get(ImageName.Ghosts);
		const { x: width, y: height } = this.dimensions;
		const frames = Array.from(
			{ length: FRAME_COUNT },
			(_, col) =>
				new Sprite(sheet, col * width, this.spriteRow * height, width, height),
		);
		this.animation = new Animation(frames, 0.15);

		this.stateMachine = new StateMachine();
		this.stateMachine.add(
			GhostStateName.Wander,
			new GhostWanderState(services, this),
		);
		this.stateMachine.add(
			GhostStateName.Flee,
			new GhostFleeState(services, this),
		);
		this.stateMachine.add(
			GhostStateName.Chase,
			new GhostChaseState(services, this),
		);
		this.stateMachine.add(
			GhostStateName.Evade,
			new GhostEvadeState(services, this),
		);
		this.stateMachine.add(
			GhostStateName.Captured,
			new GhostCapturedState(services, this),
		);
		this.stateMachine.change(this.stateName);
	}

	/**
	 * Which row of the ghost sheet this ghost uses. A getter rather than a
	 * field, because the constructor reads it to cut the frames, and a
	 * subclass's fields aren't set yet while the base constructor runs.
	 *
	 * @returns {number} Row on the ghost sheet.
	 */
	get spriteRow() {
		return GREY_ROW;
	}

	/**
	 * Whether the flashlight can find this ghost. PlayState only marks a ghost
	 * lit when this is true. Ghosts that can turn invisible override it.
	 *
	 * @returns {boolean} Whether the beam can light it.
	 */
	get canBeLit() {
		return true;
	}

	/**
	 * How visible the ghost stays when the beam isn't on it. 0 means it
	 * disappears completely; ghosts that should be seen coming override it.
	 *
	 * @returns {number} Lowest visibility, from 0 to 1.
	 */
	get minimumVisibility() {
		return 0;
	}

	/**
	 * Where the current frame is drawn, relative to position. The ghost sheet
	 * frames are 32 x 32 like the sprite box, so they need no shift.
	 *
	 * @returns {Point} Offset in pixels.
	 */
	get drawOffset() {
		return { x: 0, y: 0 };
	}

	/**
	 * Whether the ghost steers around the flashlight beam while chasing.
	 *
	 * @returns {boolean} False for ghosts that don't care about the beam.
	 */
	get avoidsBeam() {
		return false;
	}

	/**
	 * Cries played when the beam first catches the ghost. One plays at random.
	 *
	 * @returns {string[]} Sound names, or none for a ghost with its own voice.
	 */
	get crySounds() {
		return GHOST_CRY_SOUNDS;
	}

	/**
	 * Sounds played when the ghost touches the player. One plays at random.
	 *
	 * @returns {string[]} Sound names.
	 */
	get hitSounds() {
		return GHOST_LAUGH_SOUNDS;
	}

	/**
	 * Called when this ghost takes one of the player's hearts. Most ghosts
	 * carry on as before.
	 *
	 * @returns {void}
	 */
	onHitPlayer() {}

	/** @returns {string} Sound played when the ghost is captured. */
	get captureSound() {
		return SoundName.GhostVanish;
	}

	/**
	 * Stops anything the ghost is saying. Normal ghosts don't keep talking,
	 * so there's nothing to stop.
	 *
	 * @returns {void}
	 */
	silence() {}

	/**
	 * A light the ghost gives off through the darkness. Normal ghosts give
	 * none; the maid glows red.
	 *
	 * @returns {Glow | null} The light, or null for none.
	 */
	get glow() {
		return null;
	}

	/** @returns {number} How much bigger than its frames the ghost is drawn. */
	get drawScale() {
		return 1;
	}

	/** @returns {number} Pixels per second while fleeing. */
	get fleeSpeed() {
		return GHOST_FLEE_SPEED;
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

		// Once caught, it stays captured whatever its type would choose.
		const next = this.isCaptured ? GhostStateName.Captured : this.chooseState();
		if (next !== this.stateName) {
			this.stateName = next;
			this.stateMachine.change(next);
		}

		this.stateMachine.update(dt);
	}

	/**
	 * Picks the state the ghost should be in this frame. The base ghost always
	 * wanders; each ghost type overrides this with its own rule.
	 *
	 * @returns {GhostStateNames} State to be in.
	 */
	chooseState() {
		return GhostStateName.Wander;
	}

	/**
	 * Fills capture progress while lit and drains it slowly while not, so the
	 * beam slipping off a moving ghost for a moment doesn't reset it.
	 *
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	updateCapture(dt) {
		if (this.isCaptured) {
			return;
		}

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

	/** @returns {boolean} Whether it has finished fading away after capture. */
	get isGone() {
		return this.isCaptured && this.captureFade <= 0;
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
		// A captured ghost stays fully shown while it fades out on its own.
		if (this.isCaptured) {
			this.visibility = 1;
			return;
		}

		this.visibility = this.isLit
			? Math.min(1, this.visibility + GHOST_FADE_IN_SPEED * dt)
			: Math.max(
					this.minimumVisibility,
					this.visibility - GHOST_FADE_OUT_SPEED * dt,
				);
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
		const x = Math.round(this.position.x + this.drawOffset.x + tremble);
		const y = Math.round(this.position.y + this.drawOffset.y + bob);

		context.save();

		// A captured ghost shrinks toward its centre as it fades.
		if (this.isCaptured) {
			const { x: centerX, y: centerY } = this.center;
			context.translate(centerX, centerY);
			context.scale(this.captureFade, this.captureFade);
			context.translate(-centerX, -centerY);
		}

		context.globalAlpha = 0.85 * this.visibility * this.captureFade;
		frame.render(context, x, y, this.drawScale);

		// Drawing the sprite again with "lighter" adds its colours on top,
		// which makes it glow. The glow grows with capture progress.
		if (this.captureFraction > 0) {
			context.globalCompositeOperation = "lighter";
			context.globalAlpha =
				0.6 * this.captureFraction * this.visibility * this.captureFade;
			frame.render(context, x, y, this.drawScale);
		}
		context.restore();
	}
}
