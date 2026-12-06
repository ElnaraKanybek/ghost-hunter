// Loads the tile and prop descriptions that come with the Gravewood Manor
// pack. They say where each tile is on its sheet and which corners it fits,
// so the map can pick the right wall, rug and floor tile by itself.

const ROOT = "./assets/images/GravewoodManor_Lite/PNG/16";

/** @type {GravewoodData | undefined} */
let data;

/**
 * Fetches every Gravewood JSON file. main.js waits for this before the game
 * starts, so getGravewood() always has the data.
 *
 * @returns {Promise<void>}
 */
export async function loadGravewood() {
	const [wall, features, parquet, rug, props] = await Promise.all(
		[
			`${ROOT}/tiles/manor_wall_ash_blue/manor_wall_ash_blue.json`,
			`${ROOT}/tiles/wall_features_ash_blue/wall_features_ash_blue.json`,
			`${ROOT}/tiles/parquet/parquet.json`,
			`${ROOT}/tiles/rug_wine/rug_wine.json`,
			`${ROOT}/props/props.json`,
		].map(loadJson),
	);

	data = { wall, features, parquet, rug, props: props.props };
}

/**
 * @returns {GravewoodData} The loaded Gravewood descriptions.
 */
export function getGravewood() {
	if (!data) {
		throw new Error("Call loadGravewood() before starting the game.");
	}

	return data;
}

/**
 * @param {string} path Path to a JSON file.
 * @returns {Promise<any>} The parsed file.
 */
async function loadJson(path) {
	const response = await fetch(path);

	return response.json();
}
