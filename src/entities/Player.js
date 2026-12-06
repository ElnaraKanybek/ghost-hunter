import Input from "@lib/Input.js";
import StateMachine from "@lib/StateMachine.js";
import Vector from "@lib/Vector.js";
import {
	PLAYER_BLINK_INTERVAL,
	PLAYER_DAMAGE_COOLDOWN,
	PLAYER_MAX_HEALTH,
	PLAYER_SPEED,
} from "@src/config.js";
import { Direction, PlayerStateName } from "@src/enums.js";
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
		this.stateMachine.change(PlayerStateName.Idle);
	}

	/**
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	update(dt) {
		this.damageCooldown = Math.max(0, this.damageCooldown - dt);
		this.stateMachine.update(dt);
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
	 * Turns to face a held direction: aimAngle keeps all 8 directions for the
	 * flashlight, and facing picks one of the 4 sprite rows. The sheet has no
	 * diagonal rows, so diagonals show the left or right row.
	 *
	 * @param {Vector} direction Held direction, like (1, -1).
	 * @returns {boolean} Whether the sprite row changed.
	 */
	faceToward(direction) {
		this.aimAngle = Math.atan2(direction.y, direction.x);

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

		if (this.isInvincible && blinkStep % 2 === 0) {
			return;
		}

		this.stateMachine.render(context);
	}
}
