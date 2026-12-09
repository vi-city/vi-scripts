// The Time page: the clock and how fast the world runs.

import { clock } from "./game.js";
import { action, choice, slider, toggle } from "./rows.js";

const SPEEDS = [1, 0.5, 0.25, 0.1].map((speed) => ({ label: speed === 1 ? "normal" : `${speed}×`, value: speed }));

/** Turns the clock by whole hours, the minutes as they were. */
function turn(hours) {
  const hour = (natives.getClockHours() + hours + 24) % 24;
  natives.setClockTime(hour, natives.getClockMinutes(), 0, false);
  return `It is ${clock()}`;
}

export const time = {
  title: "Time",
  sub: clock,
  rows: [
    slider("Hour", "Sets the clock to the hour, on the hour.", {
      from: 0,
      to: 23,
      step: 1,
      start: 12,
      format: (hour) => `${String(hour).padStart(2, "0")}:00`,
      apply: (hour) => natives.setClockTime(hour, 0, 0, false),
      read: () => natives.getClockHours(),
    }),
    action("An hour forward", "The clock jumps an hour ahead.", () => turn(1)),
    action("An hour back", "The clock jumps an hour back.", () => turn(-1)),
    toggle("Freeze the clock", "The time of day stands still.", {
      set: (on) => natives.pauseClock(on, 0),
    }),
    toggle("Follow this computer's clock", "The game's time of day is the real one.", {
      set: () => {},
      hold: () => {
        const now = new Date();
        natives.setClockTime(now.getHours(), now.getMinutes(), now.getSeconds(), false);
      },
    }),
    choice("Game speed", "Slow motion: how fast the world runs.", SPEEDS, (speed) => natives.setTimeScale(speed)),
  ],
};
