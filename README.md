# vi-scripts

Scripts for [vi-scripthook](https://github.com/vi-city/vi-scripthook): GTA VI mods in JavaScript.

Each folder here is one script: copy it into the scripthook's scripts folder (`Larp\mods\scripts` by default, or
where `vi_scripthook_conf.toml` points), and press F11 in the game or reload it from the desktop app.

| Script | What it does |
| --- | --- |
| [`menu`](menu/main.js) | F4 opens a menu in the game's picture: Up and Down move, Enter does a row, Left and Right change a switch, a choice or a slider, Backspace goes back; while it is open the game does not act on those keys. Its pages: the player (health, the police, how they move, noclip, no reload), the vehicle they are in (repairs, speed), teleport (the map's waypoint, places saved, steps), the time, the weather, the world (traffic, pedestrians, patrols, an explosion), the camera and the radio, and the menu's own settings (its key, side, size and colour). The pages start at [`pages.js`](menu/pages.js) and the kinds of row are in [`rows.js`](menu/rows.js); the look is [`menu.rml`](menu/menu.rml) and [`menu.rcss`](menu/menu.rcss), RmlUi's HTML and CSS, after `design/menu.pen` of vi-scripthook. |
| [`noclip`](noclip/main.js) | F3 turns it on and off. The player flies where the camera looks, through walls, unhurt: W A S D (or the left stick), Space up, Ctrl down, Shift faster. Also `(await import("script:noclip")).toggle()` from a snippet or an agent. |

What a script sees (`natives`, `keys`, `ui`, the timers, `console`) is in vi-scripthook's
[`crates/vi-js/README.md`](https://github.com/vi-city/vi-scripthook/blob/main/crates/vi-js/README.md). Its release
package has `vi-scripthook.d.ts`, which makes an editor other than the desktop app complete the game's commands.
