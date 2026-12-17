import Animation from "@lib/Animation.js";
import Sprite from "@lib/Sprite.js";
import {
	MAID_ALERT_SOUNDS,
	MAID_DODGE_SOUNDS,
	MAID_HIT_SOUNDS,
	MAID_NEARBY_SOUNDS,
	MAID_TIRED_SOUNDS,
	MAID_VOICE_SOUNDS,
} from "@src/assets.js";
import {
	HUNTER_CHASE_RANGE,
	HUNTER_DODGES,
	HUNTER_DRAW_SCALE,
	HUNTER_EVADE_HOLD,
	HUNTER_GLOW_COLOR,
	HUNTER_GLOW_RADIUS,
	HUNTER_HIT_COOLDOWN,
	HUNTER_MIN_VISIBILITY,
	HUNTER_MURMUR_MAX_GAP,
	HUNTER_MURMUR_MIN_GAP,
	HUNTER_NEARBY_RANGE,
	HUNTER_REACTION_TIME,
	HUNTER_SPEED,
	HUNTER_TIRED_TIME,
	HUNTER_VOICE_COOLDOWN,
} from "@src/config.js";
import { GhostStateName, ImageName, SoundName } from "@src/enums.js";
import { pickRandom, randomBetween } from "@src/random.js";
import TileMap from "@src/systems/TileMap.js";
import Ghost from "./Ghost.js";

/** Seconds she must go without hunting before spotting the player is "new" again. */
const FRESH_HUNT_TIME = 5;

/** Seconds the chase squeal keeps playing after she stops hunting. */
const CHASE_LOOP_LINGER_TIME = 2;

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

	/** @type {Animation<Sprite>[]} One floating animation per sheet row. */
	directionAnimations;

	/** Seconds the beam has been on her without a break. */
	litTime = 0;

	/** Dodges since she last rested; she tires out at HUNTER_DODGES. */
	dodges = 0;

	/** Seconds left tired, when she can't dodge. */
	tiredTimer = 0;

	/** Seconds left backing off after she took a heart. */
	retreatTimer = 0;

	/** Seconds she keeps dodging after the beam leaves her. */
	evadeHold = 0;

	/** Seconds until a less important line can play. */
	voiceCooldown = 0;

	/** Seconds until she murmurs again while drifting nearby. */
	murmurTimer = randomBetween(HUNTER_MURMUR_MIN_GAP, HUNTER_MURMUR_MAX_GAP);

	/** Seconds since she last chased or dodged, so she only cries out on a fresh hunt. */
	calmTime = Infinity;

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
		this.retreatTimer = Math.max(0, this.retreatTimer - dt);
		this.evadeHold = Math.max(0, this.evadeHold - dt);
		const wasTired = this.isTired;
		const previousState = this.stateName;
		this.updateStamina(dt);

		const before = { x: this.position.x, y: this.position.y };
		super.update(dt);

		// Caught: no more turning, voice lines or loops while she fades.
		if (this.isCaptured) {
			return;
		}

		this.faceMovement(this.position.x - before.x, this.position.y - before.y);
		this.updateVoice(dt, previousState, wasTired);
		this.updateLoops();
	}

	/**
	 * Gives her a voice of her own: she cries out when she spots the player,
	 * snaps when she dodges the beam, howls when she tires, and murmurs now
	 * and then while she drifts nearby unseen.
	 *
	 * @param {number} dt Elapsed seconds.
	 * @param {GhostStateNames} previousState State she was in before this update.
	 * @param {boolean} wasTired Whether she was tired before this update.
	 * @returns {void}
	 */
	updateVoice(dt, previousState, wasTired) {
		this.voiceCooldown = Math.max(0, this.voiceCooldown - dt);
		const state = this.stateName;
		const distance = this.distanceToPlayer();
		const wasCalm = this.calmTime >= FRESH_HUNT_TIME;

		this.calmTime =
			state === GhostStateName.Chase || state === GhostStateName.Evade
				? 0
				: this.calmTime + dt;

		if (this.isTired && !wasTired) {
			this.say(MAID_TIRED_SOUNDS, true);
		} else if (state === GhostStateName.Evade && previousState !== state) {
			this.say(MAID_DODGE_SOUNDS, true);
		} else if (state === GhostStateName.Chase && wasCalm) {
			this.say(MAID_ALERT_SOUNDS);
		} else if (
			state === GhostStateName.Wander &&
			!this.isLit &&
			distance < HUNTER_NEARBY_RANGE
		) {
			this.murmurTimer -= dt;
			if (this.murmurTimer <= 0) {
				this.say(MAID_NEARBY_SOUNDS);
				this.murmurTimer = randomBetween(
					HUNTER_MURMUR_MIN_GAP,
					HUNTER_MURMUR_MAX_GAP,
				);
			}
		}
	}

	/**
	 * Plays one of her lines, cutting off whatever she was saying. A line
	 * that doesn't interrupt waits out HUNTER_VOICE_COOLDOWN instead.
	 *
	 * @param {string[]} sounds Lines to pick from at random.
	 * @param {boolean} [interrupt=false] Whether it may cut in during the cooldown.
	 * @returns {void}
	 */
	say(sounds, interrupt = false) {
		if (!interrupt && this.voiceCooldown > 0) {
			return;
		}

		this.stopVoice();
		this.services.sounds.play(pickRandom(sounds));
		this.voiceCooldown = HUNTER_VOICE_COOLDOWN;
	}

	/** Stops whatever she's saying, but not her lullaby. @returns {void} */
	stopVoice() {
		for (const name of MAID_VOICE_SOUNDS) {
			this.services.sounds.stop(name);
		}
	}

	/** Stops whatever she's saying and both of her loops. @returns {void} */
	silence() {
		this.stopVoice();
		this.services.sounds.stop(SoundName.MaidChaseLoop);
		this.services.sounds.stop(SoundName.MaidLullaby);
	}

	/**
	 * Her two loops. While she hunts the player (and for a moment after), a
	 * high-pitched squeal plays, so they hear her coming before they see her.
	 * While she's close but not hunting, her lullaby plays instead, a warning
	 * that she's somewhere nearby. A looping sound only plays one copy, so
	 * calling play() every frame is safe.
	 *
	 * @returns {void}
	 */
	updateLoops() {
		const { sounds } = this.services;
		const isHunting = this.calmTime < CHASE_LOOP_LINGER_TIME;
		const isNearby =
			!isHunting && this.distanceToPlayer() < HUNTER_NEARBY_RANGE;

		if (isHunting) {
			sounds.play(SoundName.MaidChaseLoop);
		} else {
			sounds.stop(SoundName.MaidChaseLoop);
		}

		if (isNearby) {
			sounds.play(SoundName.MaidLullaby);
		} else {
			sounds.stop(SoundName.MaidLullaby);
		}
	}

	/** @returns {string[]} None: she speaks through updateVoice() instead. */
	get crySounds() {
		return [];
	}

	/** @returns {string[]} Her shrill wail instead of the other ghosts' laugh. */
	get hitSounds() {
		return MAID_HIT_SOUNDS;
	}

	/**
	 * Her red glow, which the darkness renderer cuts through the dark and
	 * tints red. It breathes slowly, so it reads as something alive.
	 *
	 * @returns {Glow} Where and how she glows.
	 */
	get glow() {
		const pulse = 1 + 0.12 * Math.sin(this.elapsed * 2.5);

		return {
			x: this.center.x,
			y: this.center.y,
			radius: HUNTER_GLOW_RADIUS * pulse,
			color: HUNTER_GLOW_COLOR,
		};
	}

	/** @returns {ParticleColour} Her wisps are red, like her glow. */
	get captureColour() {
		return { r: 255, g: 70, b: 80 };
	}

	/** Backs off after taking a heart. @returns {void} */
	onHitPlayer() {
		this.retreatTimer = HUNTER_HIT_COOLDOWN;
	}

	/** @returns {string} Her own dying wail. */
	get captureSound() {
		return SoundName.MaidCaptured;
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
			this.stateName === GhostStateName.Evade &&
			!this.isLit &&
			this.evadeHold <= 0;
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
	 * Right after taking a heart she backs away. In the beam she dodges out
	 * of it once she notices, unless she's tired. Out of the beam she chases
	 * the player when they're close.
	 *
	 * @returns {GhostStateNames} State to be in.
	 */
	chooseState() {
		// Just took a heart: back away from the player until the cooldown ends.
		if (this.retreatTimer > 0) {
			return GhostStateName.Flee;
		}

		const isDodging = this.stateName === GhostStateName.Evade;

		if (this.isLit) {
			// Once she's dodging she keeps going, even if the beam catches her
			// again; the reaction time is only for starting a dodge.
			if (
				!this.isTired &&
				(isDodging || this.litTime >= HUNTER_REACTION_TIME)
			) {
				this.evadeHold = HUNTER_EVADE_HOLD;
				return GhostStateName.Evade;
			}

			return GhostStateName.Wander;
		}

		// Just out of the beam: keep sidestepping a moment to clear its edge.
		if (isDodging && this.evadeHold > 0) {
			return GhostStateName.Evade;
		}

		return this.isPlayerInRange()
			? GhostStateName.Chase
			: GhostStateName.Wander;
	}

	/** @returns {boolean} Whether the player is close enough to hunt. */
	isPlayerInRange() {
		return this.distanceToPlayer() <= HUNTER_CHASE_RANGE;
	}

	/** @returns {number} Pixels from her centre to the player's. */
	distanceToPlayer() {
		const ghost = this.center;
		const player = this.player.center;

		return Math.hypot(player.x - ghost.x, player.y - ghost.y);
	}
}
