// The Teleport page: to the map's waypoint, to places saved while the game runs, and by steps.

import { body, moveTo, position } from "./game.js";
import { action, choice, header } from "./rows.js";

const STEPS = [5, 1, 20, 100].map((metres) => ({ label: `${metres} m`, value: metres }));
/** A query for the ground starts from this high over the place. */
const FROM_HIGH = 1000;

let step = STEPS[0].value;
let saved = 0;

/** The height of the ground at a place, or null where the game has no ground loaded. */
function ground(place) {
  const [found, height] = natives.getGroundZAndNormalFor3dCoord({ ...place, z: FROM_HIGH });
  return found ? height : null;
}

const rounded = (place) => `${Math.round(place.x)}  ${Math.round(place.y)}`;

function toWaypoint() {
  if (!natives.isWaypointActive()) throw new Error("no waypoint is set on the map");
  const mark = natives.getWaypointCoords();
  // Far from the player the ground is not loaded yet: the player then arrives at the height they left.
  moveTo({ x: mark.x, y: mark.y, z: (ground(mark) ?? position().z) + 1 });
  return "At the waypoint";
}

function stepBy(label, note, by) {
  return action(label, note, () => {
    const from = position();
    const along = by(step);
    moveTo({ x: from.x + along.x, y: from.y + along.y, z: from.z + along.z });
    return `${label}: ${step} m`;
  });
}

const saving = action(
  "Save this place",
  "Adds where the player stands to the places above. They last until the scripts reload.",
  () => {
    const place = position();
    saved += 1;
    const name = `Place ${saved}`;
    const row = action(name, "Puts the player back where this was saved.", () => {
      moveTo(place);
      return `At ${name.toLowerCase()}`;
    });
    row.value = rounded(place);
    teleport.rows.splice(teleport.rows.indexOf(saving), 0, row);
    return `Saved as ${name.toLowerCase()}`;
  },
);

export const teleport = {
  title: "Teleport",
  rows: [
    action(
      "To the waypoint",
      "Puts the player at the waypoint set on the map, in their vehicle if they have one.",
      toWaypoint,
    ),

    header("Saved places"),
    saving,

    header("By steps"),
    choice("Step", "How far one step is.", STEPS, (metres) => {
      step = metres;
    }),
    stepBy("A step forward", "Moves the player the way they face, through what is there.", (metres) => {
      const way = natives.getEntityForwardVector(body());
      return { x: way.x * metres, y: way.y * metres, z: 0 };
    }),
    stepBy("A step up", "Lifts the player straight up.", (metres) => ({ x: 0, y: 0, z: metres })),
    stepBy("A step down", "Lowers the player straight down.", (metres) => ({ x: 0, y: 0, z: -metres })),
  ],
};
