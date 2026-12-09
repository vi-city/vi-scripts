// The menu's pages: what each row is called, says of itself, and does.
//
// A row is one of four kinds. A link opens another page. An action does a thing once. A switch is on or off, and
// may keep doing its thing while on (`hold`): the game's own scripts set the same state back. A choice is one of a
// few values.

/** How often a switch that is on does its thing again, in milliseconds. */
export const HOLD_EVERY = 750;

const link = (label, note, page) => ({ kind: "link", label, note, page });
const action = (label, note, run) => ({ kind: "action", label, note, run });
const toggle = (label, note, { set, hold = null, read = null }) => ({
  kind: "switch",
  label,
  note,
  on: false,
  set,
  hold,
  read,
});
const choice = (label, note, options, apply) => ({ kind: "choice", label, note, options, index: 0, apply });

const ped = () => natives.getLocalPlayerPed();

/** The noclip script, if it is among the scripts loaded. */
async function noclip() {
  try {
    return await import("script:noclip");
  } catch {
    throw new Error("the noclip script is not loaded");
  }
}

const player = {
  title: "Player",
  rows: [
    toggle("Invincible", "Nothing hurts the player.", {
      set: (on) => natives.setEntityInvincible(ped(), on),
      // The ped is another one after a save loads or the character changes.
      hold: () => natives.setEntityInvincible(ped(), true),
    }),
    action("Heal", "Health back to full.", () => {
      const me = ped();
      natives.setEntityHealth(me, natives.getEntityMaxHealth(me, 0), null, false, false);
      return "healed";
    }),
    action("Clear wanted level", "The police forget the player, this once.", () => {
      natives.clearPlayerWantedLevel(ped());
      return "wanted level cleared";
    }),
    toggle("Never wanted", "A wanted level is cleared as soon as it comes.", {
      set: () => {},
      hold: () => {
        const me = ped();
        if (natives.getPlayerWantedLevel(me) > 0) natives.clearPlayerWantedLevel(me);
      },
    }),
    toggle("Noclip", "Fly through walls: W A S D, Space up, Ctrl down, Shift faster. Also F3.", {
      set: async (on) => {
        const script = await noclip();
        if (script.isOn() !== on) script.toggle();
      },
      read: async () => (await noclip()).isOn(),
    }),
  ],
};

const HOURS = [0, 6, 9, 12, 15, 18, 21];
const SPEEDS = [1, 0.5, 0.25, 0.1];

const world = {
  title: "World",
  rows: [
    choice(
      "Time of day",
      "Sets the clock to the hour, on the hour.",
      HOURS.map((hour) => ({ label: `${String(hour).padStart(2, "0")}:00`, value: hour })),
      (hour) => natives.setClockTime(hour, 0, 0, false),
    ),
    toggle("Freeze the clock", "The time of day stands still.", {
      set: (on) => natives.pauseClock(on, 0),
    }),
    choice(
      "Game speed",
      "Slow motion: how fast the world runs.",
      SPEEDS.map((speed) => ({ label: speed === 1 ? "normal" : `${speed}×`, value: speed })),
      (speed) => natives.setTimeScale(speed),
    ),
  ],
};

export const root = {
  title: "Main menu",
  rows: [
    link("Player", "Invincibility, health, wanted level, noclip.", player),
    link("World", "The time of day and how fast it runs.", world),
  ],
};

/** Every switch of a page and the pages under it. */
export function switches(page = root) {
  return page.rows.flatMap((row) => {
    if (row.kind === "link") return switches(row.page);
    return row.kind === "switch" ? [row] : [];
  });
}
