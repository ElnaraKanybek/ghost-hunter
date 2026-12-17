import Input from "@lib/Input.js";
import StateMachine from "@lib/StateMachine.js";
import Vector from "@lib/Vector.js";
import {
	AIM_RELEASE_GRACE,
	PLAYER_BLINK_INTERVAL,
	PLAYER_DAMAGE_COOLDOWN,
	PLAYER_MAX_HEALTH,
	PLAYER_SPEED,
} from "@src/config.js";
import { Direction, PlayerStateName } from "@src/enums.js";
import PlayerDeadState from "@src/states/player/PlayerDeadState.js";
import PlayerIdleState from "@src/states/player/PlayerIdleState.js";
import PlayerWalkState from "@src/states/player/PlayerWalkState.js";
import TileMap from "@src/systems/TileMap.js";
import Actor from "./Actor.js";

/**
 * The ghost hunter. w a s d walk in 8 directions; aimAngle remembers the
 * last direction walked, which is where the flashlight points.
 */
export default class Player extends Actor {
	/** @type {GameServices} */
	services;

	/** @type {number} */
	speed = PLAYER_SPEED;

	/** @type {number} */
	health = PLAYER_MAX_HEALTH;

	/** @type {number} */
	maxHealth = PLAYER_MAX_HEALTH;

	/** @type {number} Seconds until the player can be hurt again. */
	damageCooldown = 0;

	/** @type {number} Radians: 0 points right and PI / 2 points down, like Math.atan2. */
	aimAngle = Math.PI / 2;

	/** @type {Vector} Direction the flashlight was last aimed, like (1, -1). */
	aimDirection = new Vector(0, 1);

	/** @type {number} Seconds a diagonal has been half-released. */
	releaseTimer = 0;

	/** @type {StateMachine} */
	stateMachine;

	/**
	 * @param {GameServices} services Game services.
	 * @param {TileMap} map Map the player walks in.
	 * @param {Point} tile Top-left of the starting tile, in pixels.
	 */
	constructor(services, map, tile) {
		// Shift the sprite up and left so the 10 x 10 hurtbox at its feet
		// starts inside the starting tile.
		super(map, tile.x - 8, tile.y - 16);
		this.services = services;

		this.stateMachine = new StateMachine();
		this.stateMachine.add(
			PlayerStateName.Idle,
			new PlayerIdleState(services, this),
		);
		this.stateMachine.add(
			PlayerStateName.Walk,
			new PlayerWalkState(services, this),
		);
		this.stateMachine.add(
			PlayerStateName.Dead,
			new PlayerDeadState(services, this),
		);
		this.stateMachine.change(PlayerStateName.Idle);
	}

	/**
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	update(dt) {
		this.damageCooldown = Math.max(0, this.damageCooldown - dt);
		this.stateMachine.update(dt);

		// The flashlight stays where it was pointing once they've fallen.
		if (!this.isDead) {
			this.updateAim(dt);
		}
	}

	/** @returns {boolean} Whether the last heart is gone. */
	get isDead() {
		return this.health <= 0;
	}

	/**
	 * Falls to the floor. Called once, when the last heart goes.
	 *
	 * @returns {void}
	 */
	die() {
		this.damageCooldown = 0;
		this.stateMachine.change(PlayerStateName.Dead);
	}

	/**
	 * Returns the direction of the held movement keys as a vector like
	 * (1, -1) for up-right, or null when nothing is held. Up and down cancel
	 * out, and so do left and right.
	 *
	 * @returns {Vector | null} Held direction.
	 */
	getHeldDirection() {
		const { input } = this.services;
		const isHeld = (/** @type {string[]} */ ...keys) =>
			keys.some((key) => input.isKeyHeld(key));

		const x =
			(isHeld(Input.KEYS.D, Input.KEYS.ARROW_RIGHT) ? 1 : 0) -
			(isHeld(Input.KEYS.A, Input.KEYS.ARROW_LEFT) ? 1 : 0);
		const y =
			(isHeld(Input.KEYS.S, Input.KEYS.ARROW_DOWN) ? 1 : 0) -
			(isHeld(Input.KEYS.W, Input.KEYS.ARROW_UP) ? 1 : 0);

		return x === 0 && y === 0 ? null : new Vector(x, y);
	}

	/**
	 * Points the flashlight the way the player walks, in 8 directions. When a
	 * diagonal is half-released (one key let go a frame before the other), it
	 * waits AIM_RELEASE_GRACE seconds before turning straight, so stopping
	 * after a diagonal leaves the beam diagonal.
	 *
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	updateAim(dt) {
		const held = this.getHeldDirection();

		if (!held) {
			this.releaseTimer = 0;
			return;
		}

		if (this.isHalfReleasingDiagonal(held)) {
			this.releaseTimer += dt;
			if (this.releaseTimer < AIM_RELEASE_GRACE) {
				return;
			}
		}

		this.releaseTimer = 0;
		this.aimDirection = held;
		this.aimAngle = Math.atan2(held.y, held.x);
	}

	/**
	 * Whether the held keys are a diagonal minus one key, like holding only W
	 * right after W + D.
	 *
	 * @param {Vector} held Held direction, like (0, -1).
	 * @returns {boolean} Whether one key of the aimed diagonal was let go.
	 */
	isHalfReleasingDiagonal(held) {
		const aim = this.aimDirection;
		const wasDiagonal = aim.x !== 0 && aim.y !== 0;
		const isStraight = held.x === 0 || held.y === 0;

		return wasDiagonal && isStraight && (held.x === aim.x || held.y === aim.y);
	}

	/**
	 * Turns the sprite to face a held direction. Facing picks one of the 4
	 * sprite rows; the sheet has no diagonal rows, so diagonals show the left
	 * or right row. The flashlight's 8-direction aim is set in updateAim().
	 *
	 * @param {Vector} direction Held direction, like (1, -1).
	 * @returns {boolean} Whether the sprite row changed.
	 */
	faceToward(direction) {
		/** @type {Facing} */
		let newFacing = direction.y < 0 ? Direction.Up : Direction.Down;
		if (direction.x !== 0) {
			newFacing = direction.x > 0 ? Direction.Right : Direction.Left;
		}

		return this.setFacing(newFacing);
	}

	/** @returns {boolean} Whether the player was hit too recently to be hurt. */
	get isInvincible() {
		return this.damageCooldown > 0;
	}

	/**
	 * Removes one heart, unless the player was just hit.
	 *
	 * @returns {boolean} Whether a heart was lost.
	 */
	takeDamage() {
		if (this.isInvincible) {
			return false;
		}

		this.health = Math.max(0, this.health - 1);
		this.damageCooldown = PLAYER_DAMAGE_COOLDOWN;
		return true;
	}

	/**
	 * Draws the current state's frame, blinking while invincible.
	 *
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @returns {void}
	 */
	render(context) {
		const blinkStep = Math.floor(this.damageCooldown / PLAYER_BLINK_INTERVAL);

		if (this.isInvincible && !this.isDead && blinkStep % 2 === 0) {
			return;
		}

		this.stateMachine.render(context);
	}
}
