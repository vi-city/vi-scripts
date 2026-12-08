# vi-scripts

Scripts for [vi-scripthook](https://github.com/vi-city/vi-scripthook): GTA VI mods in JavaScript.

Each folder here is one script: copy it into the scripthook's scripts folder (`Larp\mods\scripts` by default, or
where `vi_scripthook_conf.toml` points), and press F11 in the game or reload it from the desktop app.

| Script | What it does |
| --- | --- |
| [`noclip`](noclip/main.js) | F3 turns it on and off. The player flies where the camera looks, through walls, unhurt: W A S D (or the left stick), Space up, Ctrl down, Shift faster. Also `(await import("script:noclip")).toggle()` from a snippet or an agent. |

What a script sees (`natives`, `keys`, the timers, `console`) is in vi-scripthook's
[`crates/vi-js/README.md`](https://github.com/vi-city/vi-scripthook/blob/main/crates/vi-js/README.md). Its release
package has `vi-scripthook.d.ts`, which makes an editor other than the desktop app complete the game's commands.
