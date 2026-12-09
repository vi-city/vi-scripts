// The Player page: health, the police, how the player moves.

import { ped } from "./game.js";
import { action, header, slider, steps, toggle } from "./rows.js";

/** The noclip script, if it is among the scripts loaded. */
async function noclip() {
  try {
    return await import("script:noclip");
  } catch {
    throw new Error("the noclip script is not loaded");
  }
}

/** A switch over a state of the player's ped, set again while on: the ped is another one after a save loads. */
const state = (label, note, set) =>
  toggle(label, note, { set: (on) => set(ped(), on), hold: () => set(ped(), true) });

export const player = {
  title: "Player",
  rows: [
    header("Health"),
    state("Invincible", "Nothing hurts the player.", (me, on) => natives.setEntityInvincible(me, on)),
    action("Heal", "Health back to full.", () => {
      const me = ped();
      natives.setEntityHealth(me, natives.getEntityMaxHealth(me, 0), null, false, false);
      return "Healed";
    }),
    state("Never falls over", "Nothing knocks the player off their feet.", (me, on) =>
      natives.setPedCanRagdoll(me, !on),
    ),

    header("Police"),
    action("Clear wanted level", "The police forget the player, this once.", () => {
      natives.clearPlayerWantedLevel(ped());
      return "Wanted level cleared";
    }),
    toggle("Never wanted", "A wanted level is cleared as soon as it comes.", {
      set: () => {},
      hold: () => {
        const me = ped();
        if (natives.getPlayerWantedLevel(me) > 0) natives.clearPlayerWantedLevel(me);
      },
    }),
    steps("Highest wanted level", "The police never go above this many stars. Left and Right change it.", {
      most: 6,
      start: 6,
      apply: (stars) => natives.setMaxWantedLevel(stars),
      read: () => natives.getMaxWantedLevel(),
    }),
    state("Police ignore the player", "The police see the player and do nothing.", (me, on) =>
      natives.setPoliceIgnorePlayer(me, on),
    ),
    state("Everyone ignores the player", "Nobody reacts to the player at all.", (me, on) =>
      natives.setEveryoneIgnorePlayer(me, on),
    ),

    header("Movement"),
    slider("Move rate", "How fast the player walks and runs, against the usual. Enter puts it back.", {
      from: 0.2,
      to: 1.15,
      step: 0.05,
      start: 1,
      format: (rate) => rate.toFixed(2),
      apply: (rate) => natives.setPedMoveRateOverride(ped(), rate),
      frame: true,
    }),
    toggle("Noclip", "Fly through walls: W A S D, Space up, Ctrl down, Shift faster.", {
      set: async (on) => {
        const script = await noclip();
        if (script.isOn() !== on) script.toggle();
      },
      read: async () => (await noclip()).isOn(),
      key: "F3",
    }),
    state("Invisible", "The player is not drawn. They are still there, and still hit.", (me, on) =>
      natives.setEntityVisible(me, !on),
    ),

    header("Weapons"),
    state("No reload", "The clip never empties, so there is nothing to reload.", (me, on) =>
      natives.setPedInfiniteAmmoClip(me, on),
    ),
  ],
};
