import { MusicTracks } from "@src/assets.js";
import { ImageName } from "@src/enums.js";
import EndScreenState from "./EndScreenState.js";

/** Shown when every ghost has been captured. */
export default class WinState extends EndScreenState {
	/** @returns {string} The win image. */
	get backgroundImage() {
		return ImageName.WinBackground;
	}

	/** @returns {MusicTrack} A calm loop of pads and bells for the escape. */
	get musicTrack() {
		return MusicTracks.Win;
	}
}
