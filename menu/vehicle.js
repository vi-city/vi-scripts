// The Vehicle page: what is done to the vehicle the player is in.

import { vehicle } from "./game.js";
import { action, choice, header, slider, toggle } from "./rows.js";

/** Kilometres an hour as the game counts speed, in metres a second. */
const speed = (kmh) => kmh / 3.6;

/** The game's own top speed is under this: a limit this high is no limit. */
const NO_LIMIT = speed(1000);

const LIMITS = [
  { label: "off", value: NO_LIMIT },
  ...[50, 90, 130, 200].map((kmh) => ({ label: `${kmh} km/h`, value: speed(kmh) })),
];

/**
 * A switch over a state of the vehicle. While on it follows the player into another vehicle, and gives the one
 * left its state back.
 */
function state(label, note, set) {
  let held = null;
  const move = (to) => {
    if (held !== null && held !== to) set(held, false);
    if (to !== null) set(to, true);
    held = to;
  };
  return toggle(label, note, {
    set: (on) => move(on ? vehicle() : null),
    hold: () => {
      const now = vehicle();
      if (now !== null) move(now);
    },
  });
}

export const car = {
  title: "Vehicle",
  sub: () => (vehicle() ? "" : "on foot"),
  unavailable: () => (vehicle() ? null : "Get in a vehicle first: these rows act on the one the player is in."),
  rows: [
    header("Repairs"),
    action("Repair", "The vehicle is as it left the factory.", () => {
      natives.setVehicleFixed(vehicle());
      return "Repaired";
    }),
    action("Wash", "The dirt is gone.", () => {
      natives.setVehicleDirtLevel(vehicle(), 0);
      return "Washed";
    }),
    action("Put on its wheels", "Stands the vehicle upright where it is.", () => {
      natives.setVehicleOnGroundProperly(vehicle(), true, 0, false);
      return "On its wheels";
    }),
    state("Indestructible", "Nothing damages the vehicle.", (it, on) => natives.setEntityInvincible(it, on)),
    state("Tyres never burst", "Bullets and spikes leave the tyres whole.", (it, on) =>
      natives.setVehicleTyresCanBurst(it, !on),
    ),

    header("Speed"),
    slider("Engine power", "More top speed, in percent over the vehicle's own. Enter puts it back.", {
      from: 0,
      to: 200,
      step: 10,
      start: 0,
      format: (more) => `+${more}%`,
      apply: (more) => vehicle() && natives.modifyVehicleTopSpeed(vehicle(), more),
    }),
    choice("Top speed limit", "The vehicle goes no faster than this.", LIMITS, (limit) =>
      natives.setEntityMaxSpeed(vehicle(), limit),
    ),
    action("Push forward", "Sets the vehicle going at 150 km/h the way it faces.", () => {
      natives.setVehicleForwardSpeed(vehicle(), speed(150), false);
      return "Pushed";
    }),
    action("Stop dead", "The vehicle stands still at once.", () => {
      natives.setVehicleForwardSpeed(vehicle(), 0, false);
      return "Stopped";
    }),

    header("The vehicle itself"),
    toggle("Engine off", "The engine does not run until this is off again.", {
      set: (on) => natives.setVehicleEngineOn(vehicle(), !on, true, false),
    }),
    state("Invisible", "The vehicle is not drawn.", (it, on) => natives.setEntityVisible(it, !on)),
  ],
};
