import { isAABBCollision } from "@lib/Collision.js";
import Particle from "@lib/Particle.js";
import ParticleSystem from "@lib/ParticleSystem.js";
import State from "@lib/State.js";
import Vector from "@lib/Vector.js";
import {
	GHOST_CRY_SOUNDS,
	GHOST_LAUGH_SOUNDS,
	MusicTracks,
} from "@src/assets.js";
import {
	CAPTURE_PARTICLES,
	DEBUG_TOGGLE_KEY,
	GHOST_CRY_COOLDOWN,
	HEARTBEAT_INTERVAL,
	HIT_SHAKE_DURATION,
	HIT_SHAKE_MAGNITUDE,
} from "@src/config.js";
import Ghost from "@src/entities/Ghost.js";
import HunterGhost from "@src/entities/HunterGhost.js";
import Player from "@src/entities/Player.js";
import ShyGhost from "@src/entities/ShyGhost.js";
import WispGhost from "@src/entities/WispGhost.js";
import { SoundName, StateName } from "@src/enums.js";
import { MANSION } from "@src/levels.js";
import { pickRandom } from "@src/random.js";
import AmbientSounds from "@src/systems/AmbientSounds.js";
import Camera from "@src/systems/Camera.js";
import DarknessRenderer from "@src/systems/DarknessRenderer.js";
import Flashlight from "@src/systems/Flashlight.js";
import TileMap from "@src/systems/TileMap.js";
import Hud from "@src/ui/Hud.js";

/** The white of the capture burst, matching the capture bar. */
const CAPTURE_COLOUR = { r: 255, g: 255, b: 255 };

/**
 * Runs the game: the player sweeps the flashlight through the dark mansion
 * and holds the beam on each ghost to capture it. A ghost that touches the
 * player takes a heart. Capturing every ghost wins; losing every heart loses.
 *
 * @extends {State<unknown>}
 */
export default class PlayState extends State {
	/** @type {TileMap | undefined} */
	map;

	/** @type {Camera | undefined} */
	camera;

	/** @type {Player | undefined} */
	player;

	/** @type {Flashlight | undefined} */
	flashlight;

	/** @type {DarknessRenderer | undefined} */
	darkness;

	/** @type {AmbientSounds | undefined} */
	ambientSounds;

	/** @type {Ghost[]} */
	ghosts = [];

	hud = new Hud();

	// Capture bursts live in the world, so they are drawn with the camera
	// (the game's own particle system draws in screen space).
	particles = new ParticleSystem();

	totalGhosts = 0;
	capturedGhosts = 0;

	/** Seconds until a ghost may cry out again. */
	cryCooldown = 0;

	/** Seconds until the next heartbeat, while on the last heart. */
	heartbeatTimer = 0;

	/**
	 * Builds a fresh mansion every time a game starts.
	 *
	 * @param {unknown} props Transition data (unused).
	 * @returns {void}
	 */
	enter(props) {
		super.enter(props);
		const map = new TileMap(MANSION, this.game.images);
		const player = new Player(this.game, map, map.playerStart);

		this.map = map;
		this.player = player;
		this.camera = new Camera(map.width, map.height);
		this.camera.follow(player.center);
		this.flashlight = new Flashlight(player, this.game);
		this.darkness = new DarknessRenderer(map.width, map.height);
		this.ambientSounds = new AmbientSounds(this.game);
		// Temporary mix until the level says which ghost goes where:
		// wisp, shy, wisp, shy, and the maid last.
		this.ghosts = map.ghostStarts.map((tile, index) => {
			if (index === map.ghostStarts.length - 1) {
				return new HunterGhost(this.game, map, tile, player);
			}
			return index % 2 === 0
				? new WispGhost(this.game, map, tile, player)
				: new ShyGhost(this.game, map, tile, player);
		});
		this.totalGhosts = this.ghosts.length;
		this.capturedGhosts = 0;
		this.cryCooldown = 0;
		this.heartbeatTimer = 0;
		this.particles = new ParticleSystem();
		this.game.music.play(MusicTracks.Play);
	}

	/**
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	update(dt) {
		const { debug, input, stateMachine } = this.game;
		const { map, camera, player, flashlight } = this;

		if (input.isKeyPressed(DEBUG_TOGGLE_KEY)) {
			debug.setVisible(!debug.isVisible);
		}

		if (!map || !camera || !player || !flashlight) {
			return;
		}

		map.update(dt);
		player.update(dt);
		camera.follow(player.center);
		flashlight.update(dt, player, map);
		this.ambientSounds?.update(dt);

		this.cryCooldown = Math.max(0, this.cryCooldown - dt);

		for (const ghost of this.ghosts) {
			const wasLit = ghost.isLit;

			// isLit is set before update() so capture uses this frame's beam.
			ghost.isLit = ghost.canBeLit && flashlight.isLit(ghost.center);
			ghost.update(dt);

			// The ghost cries out the moment the beam catches it.
			if (ghost.isLit && !wasLit && this.cryCooldown === 0) {
				this.game.sounds.play(pickRandom(GHOST_CRY_SOUNDS));
				this.cryCooldown = GHOST_CRY_COOLDOWN;
			}

			if (ghost.isCaptured) {
				this.captureGhost(ghost);
			} else if (isAABBCollision(ghost.getHurtbox(), player.getHurtbox())) {
				this.hurtPlayer(player);
			}
		}

		// Removing ghosts inside the loop above would skip the next one.
		this.ghosts = this.ghosts.filter((ghost) => !ghost.isCaptured);
		this.particles.update(dt);
		this.updateHeartbeat(dt, player);

		if (player.health <= 0) {
			stateMachine.change(StateName.GameOver, this.result);
		} else if (this.capturedGhosts === this.totalGhosts) {
			stateMachine.change(StateName.Win, this.result);
		}
	}

	/** @returns {EndScreenProps} How the round went, for the end screens. */
	get result() {
		return { captured: this.capturedGhosts, total: this.totalGhosts };
	}

	/**
	 * Takes a heart, unless the player was hit a moment ago. Overlapping lasts
	 * many frames, so the damage cooldown in Player stops one touch from
	 * emptying every heart.
	 *
	 * @param {Player} player The player.
	 * @returns {void}
	 */
	hurtPlayer(player) {
		if (!player.takeDamage()) {
			return;
		}

		const { sounds, screenShake } = this.game;
		sounds.play(SoundName.PlayerHurt);
		sounds.play(pickRandom(GHOST_LAUGH_SOUNDS));
		screenShake.start(HIT_SHAKE_DURATION, HIT_SHAKE_MAGNITUDE);
	}

	/**
	 * On the last heart, a low thump repeats like a heartbeat.
	 *
	 * @param {number} dt Elapsed seconds.
	 * @param {Player} player The player.
	 * @returns {void}
	 */
	updateHeartbeat(dt, player) {
		if (player.health !== 1) {
			this.heartbeatTimer = 0;
			return;
		}

		this.heartbeatTimer -= dt;
		if (this.heartbeatTimer <= 0) {
			this.game.sounds.play(SoundName.Heartbeat);
			this.heartbeatTimer = HEARTBEAT_INTERVAL;
		}
	}

	/**
	 * Counts a captured ghost and bursts particles out of it. The ghost is
	 * removed from the list after the update loop.
	 *
	 * @param {Ghost} ghost The captured ghost.
	 * @returns {void}
	 */
	captureGhost(ghost) {
		const { x, y } = ghost.center;

		this.capturedGhosts++;
		this.game.sounds.play(SoundName.GhostVanish);

		// Spread evenly around a circle so it reads as a "pop", each at a
		// random speed.
		for (let i = 0; i < CAPTURE_PARTICLES; i++) {
			const angle = (Math.PI * 2 * i) / CAPTURE_PARTICLES;
			const speed = 20 + Math.random() * 30;

			this.particles.add(
				new Particle(x, y, CAPTURE_COLOUR, {
					velocity: new Vector(
						Math.cos(angle) * speed,
						Math.sin(angle) * speed,
					),
					lifetime: 0.6,
					radius: 1.5,
				}),
			);
		}
	}

	/**
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @returns {void}
	 */
	render(context) {
		const { map, camera, player, flashlight, darkness } = this;

		if (!map || !camera || !player || !flashlight || !darkness) {
			return;
		}

		// The world shakes when a ghost hits; the HUD stays still.
		context.save();
		this.game.screenShake.apply(context);
		camera.apply(context);
		map.render(context, camera);

		// Furniture, ghosts and the player are drawn from top to bottom by where
		// they touch the floor, so the player can walk behind a sofa.
		const drawables = [...map.floorProps, ...this.ghosts, player].sort(
			(a, b) => a.sortY - b.sortY,
		);
		for (const drawable of drawables) {
			drawable.render(context);
		}

		// Everything above is dimmed unless the beam is on it.
		darkness.render(context, flashlight, map.lights);

		// Drawn after the darkness, so capture bursts glow in the dark.
		this.particles.render(context);

		if (this.game.debug.isVisible) {
			player.renderHurtbox(context, "rgba(0, 255, 0, 0.5)");
			for (const ghost of this.ghosts) {
				// Red when the beam is on it, blue when not, even if invisible.
				ghost.renderHurtbox(
					context,
					ghost.isLit ? "rgba(255, 0, 0, 0.5)" : "rgba(0, 120, 255, 0.5)",
				);
			}
		}

		context.restore();

		this.hud.render(context, {
			health: player.health,
			maxHealth: player.maxHealth,
			captured: this.capturedGhosts,
			total: this.totalGhosts,
			captureFraction: Math.max(
				0,
				...this.ghosts.map((ghost) => ghost.captureFraction),
			),
		});
	}
}
