# vi-scripts

Scripts for [vi-scripthook](https://github.com/vi-city/vi-scripthook): GTA VI mods in JavaScript.

Each folder here is one script: copy it into the scripthook's scripts folder (`Larp\mods\scripts` by default, or
where `vi_scripthook_conf.toml` points), and press F11 in the game or reload it from the desktop app.

| Script | What it does |
| --- | --- |
| [`menu`](menu/main.js) | F4 opens a menu in the game's picture: Up and Down move, Enter does a row, Left and Right change a switch or a choice, Backspace goes back. Its first pages: the player (invincible, heal, wanted level, noclip) and the world (time of day, the clock frozen, game speed). The rows are in [`pages.js`](menu/pages.js); the look is [`menu.rml`](menu/menu.rml) and [`menu.rcss`](menu/menu.rcss), RmlUi's HTML and CSS. |
| [`marker`](marker/main.js) | F5 puts a marker where the player stands, F6 takes them all away. A marker is a label in the game's picture where its place is on the screen, with how far it is; it fades while something stands between it and the camera. |
| [`noclip`](noclip/main.js) | F3 turns it on and off. The player flies where the camera looks, through walls, unhurt: W A S D (or the left stick), Space up, Ctrl down, Shift faster. Also `(await import("script:noclip")).toggle()` from a snippet or an agent. |

What a script sees (`natives`, `keys`, `ui`, the timers, `console`) is in vi-scripthook's
[`crates/vi-js/README.md`](https://github.com/vi-city/vi-scripthook/blob/main/crates/vi-js/README.md). Its release
package has `vi-scripthook.d.ts`, which makes an editor other than the desktop app complete the game's commands.
