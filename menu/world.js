// The World page: how full the streets are, and what else the game puts in them.

import { body, position } from "./game.js";
import { action, header, slider, toggle } from "./rows.js";

/** How far ahead of the player the explosion is, in metres. */
const AHEAD = 12;

/** A slider from none to the usual, in percent: the game is told every frame, and forgets when it is not. */
const density = (label, note, set) =>
  slider(label, note, {
    from: 0,
    to: 100,
    step: 10,
    start: 100,
    format: (percent) => `${percent}%`,
    apply: (percent) => set(percent / 100),
    frame: true,
  });

export const world = {
  title: "World",
  rows: [
    header("The streets"),
    density(
      "Traffic",
      "How many vehicles drive and stand parked, against the usual. Enter puts it back.",
      (share) => {
        natives.setVehicleDensityMultiplierThisFrame(share);
        natives.setRandomVehicleDensityMultiplierThisFrame(share);
        natives.setParkedVehicleDensityMultiplierThisFrame(share);
      },
    ),
    density("Pedestrians", "How many people walk the streets, against the usual. Enter puts it back.", (share) => {
      natives.setPedDensityMultiplierThisFrame(share);
      natives.setScenarioPedDensityMultiplierThisFrame(share);
    }),
    toggle("No police patrols", "The game puts no police of its own on the streets.", {
      set: (on) => natives.setCreateRandomCops(!on),
    }),
    toggle("No trains", "No trains run.", { set: (on) => natives.setRandomTrains(!on) }),
    toggle("No boats", "No boats sail by themselves.", { set: (on) => natives.setRandomBoats(!on) }),

    header("Trouble"),
    action(
      "Explosion ahead",
      `Something blows up ${AHEAD} metres in front of the player.`,
      () => {
        const from = position();
        const way = natives.getEntityForwardVector(body());
        const there = { x: from.x + way.x * AHEAD, y: from.y + way.y * AHEAD, z: from.z };
        natives.addExplosion(there, 0, 1, true, false, 1);
        return "Boom";
      },
      { danger: true },
    ),
  ],
};
