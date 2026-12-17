import { isAABBCollision } from "@lib/Collision.js";
import Particle from "@lib/Particle.js";
import ParticleSystem from "@lib/ParticleSystem.js";
import State from "@lib/State.js";
import Vector from "@lib/Vector.js";
import { PLAY_TRACKS } from "@src/assets.js";
import {
	CAPTURE_PARTICLES,
	CAPTURE_SHAKE_DURATION,
	CAPTURE_SHAKE_MAGNITUDE,
	CAPTURE_WISPS,
	DEBUG_TOGGLE_KEY,
	GHOST_CRY_COOLDOWN,
	HEARTBEAT_INTERVAL,
	HIT_SHAKE_DURATION,
	HIT_SHAKE_MAGNITUDE,
	HUNTER_MIN_SPAWN_DISTANCE,
	LOSE_PAUSE,
	TILE_SIZE,
	WIN_PAUSE,
} from "@src/config.js";
import Ghost from "@src/entities/Ghost.js";
import HunterGhost from "@src/entities/HunterGhost.js";
import Player from "@src/entities/Player.js";
import ShyGhost from "@src/entities/ShyGhost.js";
import WispGhost from "@src/entities/WispGhost.js";
import { GhostType, SoundName, StateName } from "@src/enums.js";
import { MANSION } from "@src/levels.js";
import { pickRandom, randomBetween } from "@src/random.js";
import AmbientSounds from "@src/systems/AmbientSounds.js";
import Camera from "@src/systems/Camera.js";
import DarknessRenderer from "@src/systems/DarknessRenderer.js";
import Flashlight from "@src/systems/Flashlight.js";
import TileMap from "@src/systems/TileMap.js";
import Hud from "@src/ui/Hud.js";

/** The white of the capture burst, matching the capture bar. */
const CAPTURE_COLOUR = { r: 255, g: 255, b: 255 };

/**
 * The background track the last game played. Each game picks a random track
 * that isn't this one, so the music changes every game and on every refresh.
 * @type {MusicTrack | null}
 */
let lastTrack = null;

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

	/**
	 * The end screen to open once endTimer runs out, or null while the round
	 * is still going. The game keeps running during that pause, so the
	 * player sees themselves fall, or the last ghost fade.
	 *
	 * @type {string | null}
	 */
	endState = null;

	/** Seconds left before endState opens. */
	endTimer = 0;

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
		// The level says which kind of ghost goes where.
		this.ghosts = map.ghostStarts.map((start) =>
			createGhost(this.game, map, start, player),
		);
		this.totalGhosts = this.ghosts.length;
		this.capturedGhosts = 0;
		// A retry reuses this state, so clear the last round's ending.
		this.endState = null;
		this.endTimer = 0;
		this.cryCooldown = 0;
		this.heartbeatTimer = 0;
		this.particles = new ParticleSystem();
		lastTrack = pickRandom(PLAY_TRACKS.filter((track) => track !== lastTrack));
		this.game.music.play(lastTrack);

		// Retrying from game over can start a game while the death sting is
		// still ringing, so cut it.
		this.game.sounds.stop(SoundName.PlayerDeath);
	}

	/**
	 * Silences the ghosts and every other gameplay sound on the way out, so
	 * nothing but the death sting follows the player onto the end screen.
	 *
	 * @returns {void}
	 */
	exit() {
		for (const ghost of this.ghosts) {
			ghost.silence();
		}

		// Cut every sound the round started, like a ghost's laugh on the last
		// hit, the heartbeat or a floor creak, so only the death sting carries
		// on into the end screen.
		for (const name of Object.values(SoundName)) {
			if (name !== SoundName.PlayerDeath) {
				this.game.sounds.stop(name);
			}
		}

		super.exit();
	}

	/**
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	update(dt) {
		const { debug, input } = this.game;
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
			const wasCaptured = ghost.isCaptured;

			// isLit is set before update() so capture uses this frame's beam.
			// A fallen player's beam can't catch anything.
			ghost.isLit =
				!player.isDead && ghost.canBeLit && flashlight.isLit(ghost.center);
			ghost.update(dt);

			// The ghost cries out the moment the beam catches it.
			if (
				ghost.isLit &&
				!wasLit &&
				!ghost.isCaptured &&
				this.cryCooldown === 0 &&
				ghost.crySounds.length > 0
			) {
				this.game.sounds.play(pickRandom(ghost.crySounds));
				this.cryCooldown = GHOST_CRY_COOLDOWN;
			}

			// A captured ghost is counted once, then fades away harmlessly.
			if (ghost.isCaptured) {
				if (!wasCaptured) {
					this.captureGhost(ghost);
				}
			} else if (
				!player.isDead &&
				isAABBCollision(ghost.getHurtbox(), player.getHurtbox())
			) {
				this.hurtPlayer(player, ghost);
			}
		}

		// Removing ghosts inside the loop above would skip the next one.
		this.ghosts = this.ghosts.filter((ghost) => !ghost.isCaptured);
		this.particles.update(dt);
		this.updateHeartbeat(dt, player);

		this.updateEnding(dt);
	}

	/**
	 * Starts the pause before an end screen when the player dies or the last
	 * ghost has faded, and opens the screen once the pause is over.
	 *
	 * @param {number} dt Elapsed seconds.
	 * @returns {void}
	 */
	updateEnding(dt) {
		const { player } = this;

		if (this.endState) {
			this.endTimer -= dt;

			if (this.endTimer <= 0) {
				this.game.stateMachine.change(this.endState);
			}
			return;
		}

		if (player?.isDead) {
			this.game.sounds.play(SoundName.PlayerDeath);
			player.die();
			this.endState = StateName.GameOver;
			this.endTimer = LOSE_PAUSE;
		} else if (this.ghosts.length === 0) {
			// Every ghost captured.
			this.endState = StateName.Win;
			this.endTimer = WIN_PAUSE;
		}
	}

	/**
	 * Takes a heart, unless the player was hit a moment ago. Overlapping lasts
	 * many frames, so the damage cooldown in Player stops one touch from
	 * emptying every heart. Each ghost type plays its own hit sound.
	 *
	 * @param {Player} player The player.
	 * @param {Ghost} ghost The ghost that touched them.
	 * @returns {void}
	 */
	hurtPlayer(player, ghost) {
		if (!player.takeDamage()) {
			return;
		}

		const { sounds, screenShake } = this.game;
		sounds.play(SoundName.PlayerHurt);
		sounds.play(pickRandom(ghost.hitSounds));
		ghost.onHitPlayer();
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
		ghost.silence();
		this.game.sounds.play(ghost.captureSound);

		this.game.screenShake.start(
			CAPTURE_SHAKE_DURATION,
			CAPTURE_SHAKE_MAGNITUDE,
		);

		// A white "pop": spread evenly around a circle, each at a random
		// speed, size and lifetime so the ring breaks up as it spreads.
		for (let i = 0; i < CAPTURE_PARTICLES; i++) {
			const angle = (Math.PI * 2 * i) / CAPTURE_PARTICLES;
			const speed = randomBetween(30, 90);

			this.particles.add(
				new Particle(x, y, CAPTURE_COLOUR, {
					velocity: new Vector(
						Math.cos(angle) * speed,
						Math.sin(angle) * speed,
					),
					lifetime: randomBetween(0.4, 0.9),
					radius: randomBetween(1, 2),
				}),
			);
		}

		// Then slow wisps in the ghost's own colour float up out of it, as
		// if what's left of it is drifting away.
		for (let i = 0; i < CAPTURE_WISPS; i++) {
			this.particles.add(
				new Particle(
					x + randomBetween(-6, 6),
					y + randomBetween(-6, 6),
					ghost.captureColour,
					{
						velocity: new Vector(
							randomBetween(-12, 12),
							randomBetween(-35, -15),
						),
						lifetime: randomBetween(1, 1.8),
						radius: randomBetween(1.5, 2.5),
					},
				),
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
		const glows = this.ghosts
			.map((ghost) => ghost.glow)
			.filter((glow) => glow !== null);
		darkness.render(context, flashlight, map.lights, glows);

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
				...this.ghosts.map((ghost) =>
					ghost.isCaptured ? 0 : ghost.captureFraction,
				),
			),
		});
	}
}

/**
 * Builds the ghost a level asks for. Wisps and shy ghosts start where the
 * level puts them; the hunter (the maid) appears somewhere new each game.
 *
 * @param {GameServices} game Shared game services.
 * @param {TileMap} map The mansion.
 * @param {GhostStart} start Where the ghost goes, and which kind it is.
 * @param {Player} player The player.
 * @returns {Ghost} The new ghost.
 */
function createGhost(game, map, start, player) {
	const tile = { x: start.x, y: start.y };

	switch (start.type) {
		case GhostType.Wisp:
			return new WispGhost(game, map, tile, player);
		case GhostType.Shy:
			return new ShyGhost(game, map, tile, player);
		case GhostType.Hunter:
			return new HunterGhost(
				game,
				map,
				findMaidSpawn(map, player, tile),
				player,
			);
		default:
			throw new Error(`Unknown ghost type: ${start.type}`);
	}
}

/**
 * Picks a random floor tile for the ghost maid, far enough from the player
 * that she doesn't start on top of them. Falls back to her start in the level
 * if no random tile works.
 *
 * @param {TileMap} map The mansion.
 * @param {Player} player The player.
 * @param {Point} fallback Her start in the level.
 * @returns {Point} Top-left of the tile, in pixels.
 */
function findMaidSpawn(map, player, fallback) {
	for (let attempt = 0; attempt < 300; attempt++) {
		const tile = {
			x: Math.floor(Math.random() * map.cols) * TILE_SIZE,
			y: Math.floor(Math.random() * map.rows) * TILE_SIZE,
		};
		// Same body a ghost has on that tile: 16 x 18 at the tile's corner.
		const fits = map.isAreaOpen({ ...tile, width: 16, height: 18 });
		const distance = Math.hypot(
			tile.x + 8 - player.center.x,
			tile.y + 9 - player.center.y,
		);

		if (fits && distance >= HUNTER_MIN_SPAWN_DISTANCE) {
			return tile;
		}
	}

	return fallback;
}
