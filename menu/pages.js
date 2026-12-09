// The menu's first page: a link to each of the others, with a word on how each stands.

import { extras } from "./extras.js";
import { clock, vehicle } from "./game.js";
import { player } from "./player.js";
import { active, link } from "./rows.js";
import { settings } from "./settings.js";
import { teleport } from "./teleport.js";
import { time } from "./time.js";
import { car } from "./vehicle.js";
import { weather, weatherNow } from "./weather.js";
import { world } from "./world.js";

/** `hooks` are what the settings page asks of the menu itself (settings.js). */
export function pages(hooks) {
  return {
    title: "Main menu",
    rows: [
      link("Player", "Health, the police, how the player moves, their weapon.", player, active(player)),
      link("Vehicle", "Repairs, speed and more for the vehicle the player is in.", car, () =>
        vehicle() ? active(car)() : "on foot",
      ),
      link("Teleport", "To the map's waypoint, to saved places, by steps.", teleport),
      link("Time", "The clock and how fast the world runs.", time, clock),
      link("Weather", "The sky, changed at once.", weather, weatherNow),
      link("World", "How full the streets are, and trouble.", world, active(world)),
      link("Camera and radio", "A camera that holds still, the next track.", extras, active(extras)),
      link("Settings", "Where the menu stands, how it looks, which key opens it.", settings(hooks)),
    ],
  };
}
