// The Settings page: where the menu stands, how it looks, which key opens it. They last until the scripts reload.

import { action, choice, toggle } from "./rows.js";

const options = (...labels) => labels.map((label) => ({ label, value: label }));

/** How the menu is set: `main.js` reads it when it draws and when it listens for its key. */
export const look = {
  key: "F4",
  /** Classes of the menu's frame: the side of the screen, the size, the colour. */
  side: "",
  size: "",
  accent: "",
  /** Whether the line that says where the player is shows. */
  where: true,
};

/** `changed` redraws the menu as it is now set; `reset` puts every row of the menu back. */
export function settings({ changed, reset }) {
  const set = (name, classes) => (label) => {
    look[name] = classes[label] ?? "";
    changed();
  };
  const where = toggle("Hide the position line", "The line with the coordinates, the heading and the time goes.", {
    set: (on) => {
      look.where = !on;
      changed();
    },
  });
  const page = {
    title: "Settings",
    rows: [
      choice("Menu key", "The key that opens and closes the menu.", options("F4", "F5", "F6", "F2"), (key) => {
        look.key = key;
      }),
      choice(
        "Side of the screen",
        "Where the menu stands.",
        options("left", "right"),
        set("side", { right: "right" }),
      ),
      choice(
        "Size",
        "How large the menu is.",
        options("normal", "large", "small"),
        set("size", { large: "large", small: "small" }),
      ),
      choice(
        "Colour",
        "The colour of the row picked and of the line under the title.",
        options("pink", "teal", "amber", "violet"),
        set("accent", { teal: "teal", amber: "amber", violet: "violet" }),
      ),
      where,
      action(
        "Turn everything off",
        "Every switch off and every value back, on all the pages but this one.",
        reset,
        {
          danger: true,
        },
      ),
    ],
  };
  // The menu's own rows: "Turn everything off" leaves them as they are.
  for (const row of page.rows) row.own = true;
  return page;
}
