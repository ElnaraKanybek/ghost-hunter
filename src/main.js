/**
 * Ghost Hunter
 *
 * Elnara Kanybek
 *
 * A top-down horror game: sweep a flashlight through a pitch-black mansion
 * and hold the beam on every ghost to capture it before they drain your health.
 *
 * Asset sources are listed in README.md.
 */

import Canvas from "@lib/Canvas.js";
import Game from "@lib/Game.js";
import {
	fontDefinitions,
	imageDefinitions,
	soundDefinitions,
} from "./assets.js";
import { CANVAS_HEIGHT, CANVAS_WIDTH, PIXEL_ART } from "./config.js";
import { StateName } from "./enums.js";
import { loadGravewood } from "./gravewood.js";
import GameOverState from "./states/GameOverState.js";
import InstructionsState from "./states/InstructionsState.js";
import PlayState from "./states/PlayState.js";
import TitleScreenState from "./states/TitleScreenState.js";
import WarningState from "./states/WarningState.js";
import WinState from "./states/WinState.js";

const game = new Game(
	new Canvas(CANVAS_WIDTH, CANVAS_HEIGHT, { pixelArt: PIXEL_ART }),
	fontDefinitions,
	imageDefinitions,
	soundDefinitions,
);

game.addState(StateName.TitleScreen, TitleScreenState);
game.addState(StateName.Instructions, InstructionsState);
game.addState(StateName.Warning, WarningState);
game.addState(StateName.Play, PlayState);
game.addState(StateName.Win, WinState);
game.addState(StateName.GameOver, GameOverState);

await loadGravewood();
game.services.stateMachine.change(StateName.TitleScreen);
game.start();
