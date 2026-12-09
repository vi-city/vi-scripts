ц// The Camera and radio page.

import { action, toggle } from "./rows.js";

export const extras = {
  title: "Camera and radio",
  rows: [
    toggle("No camera shake", "The camera holds still through crashes and explosions.", {
      set: () => {},
      hold: () => natives.stopGameplayCamShaking(true),
      frame: true,
    }),
    action("Next radio track", "The station the player hears skips to its next track.", () => {
      natives.skipRadioForward();
      return "Skipped";
    }),
  ],
};
