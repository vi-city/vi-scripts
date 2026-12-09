// The Weather page: one of the game's kinds of weather, set at once.

import { pick } from "./rows.js";

// The names the game takes, and the kind it then says it has: each read in the running game on build 1.0.2.1 with
// `setWeatherWithTransition` and `getCurrWeatherState`. A name the game does not know changes nothing.
const KINDS = [
  ["Sunny", "SUNNY", 0x57f53c65],
  ["Clear", "CLEAR", 0xcf3a0f21],
  ["Clouds", "CLOUDS", 0x744768b7],
  ["Overcast", "OVERCAST", 0x5ebc0df0],
  ["Drizzle", "DRIZZLE", 0x1a537e25],
  ["Rain", "RAIN", 0x2f55e2be],
  ["Thunderstorm", "THUNDERSTORM", 0xfa4d667f],
  ["Hurricane", "HURRICANE", 0x03653f47],
  ["Fog", "FOG", 0x9033ff87],
];

/** The kind of weather the game has now, as it names it itself. */
const now = () => natives.getCurrWeatherState()[0];

/** What the weather is called here: nothing for a kind that is none of this page's. */
export function weatherNow() {
  const kind = now();
  return KINDS.find(([, , answers]) => answers === kind)?.[0] ?? "";
}

export const weather = {
  title: "Weather",
  sub: weatherNow,
  rows: KINDS.map(([label, name, answers]) =>
    pick(
      label,
      "The sky changes at once. The dot marks the weather the game has now.",
      () => {
        // With these options and no seconds the weather changed at once in the running game.
        natives.setWeatherWithTransition(natives.getHashKey(name), true, true, false, 0, false, true);
        return `Weather: ${label.toLowerCase()}`;
      },
      () => now() === answers,
    ),
  ),
};
