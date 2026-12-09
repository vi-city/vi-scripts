// A menu in the game's picture: F4 opens and closes it.
//
// Up and Down move, Enter does a row (opens a page, does an action, turns a switch, puts a slider back), Left and
// Right change a switch, a choice or a slider, Backspace goes back a page. While it is open the game does not act
// on those keys (controls.js).
//
// The pages are in pages.js and the files it names, the kinds of row in rows.js. How the menu looks is menu.rml
// and menu.rcss, after design/menu.pen of vi-scripthook; view.js writes the rows as RML.

import { block } from "./controls.js";
import { clock, heading, position } from "./game.js";
import { pages } from "./pages.js";
import { changed, every, HOLD_EVERY, picked } from "./rows.js";
import { look } from "./settings.js";
import * as view from "./view.js";

const NAME = "vi menu";
/** The keys the menu takes. */
const TAKEN = ["Up", "Down", "Left", "Right", "Enter", "Backspace"];
/** How many rows show at once, group names among them; a longer page scrolls. */
const SHOWN = 10;
/** A key held this long starts repeating, this often: in milliseconds. */
const REPEAT_AFTER = 350;
const REPEAT_EVERY = 90;
/** How long the line that says what a row did stays: in milliseconds. */
const STATUS_FOR = 2500;
/** How often an open menu reads again what the game says: the clock, the weather, where the player is. */
const LOOK_EVERY = 250;
/** The classes of the menu's frame the settings choose among. */
const LOOKS = ["right", "small", "large", "teal", "amber", "violet"];
/** The fonts design/menu.pen draws the menu in, in the folder `fonts` with their licences. */
const FONTS = ["IBMPlexSans-Regular.ttf", "IBMPlexSans-SemiBold.ttf", "JetBrainsMono-Regular.ttf"];

// A scripthook from before `ui.loadFont` has Segoe UI alone: the menu is then drawn in that.
const ownFonts = typeof ui.loadFont === "function";
if (ownFonts) for (const file of FONTS) ui.loadFont(`fonts/${file}`);

const root = pages({ changed: restyle, reset });
/** The rows that keep doing their thing, whether the menu is open or not. */
const kept = every(root).filter((row) => row.kind === "switch" || row.kind === "slider");

/** The document, while the menu is open. @type {number | null} */
let menu = null;
/** The pages from the first to the one shown, each with the row picked in it. */
const trail = [{ page: root, row: root.rows.find(picked) }];
let status = { text: "", failed: false, until: 0 };
const heldSince = new Map();
let heldLast = 0;
let lookedLast = 0;
/** Whether the menu's keys were let go since it closed: one still held is the menu's, not yet the game's. */
let letGo = true;
/** What the document shows now, so that only what changed is sent to it. */
const shown = new Map();

const here = () => trail[trail.length - 1];

/** What a page or a row says of the game, or nothing when the game would not say: the menu draws regardless. */
function told(ask) {
  try {
    return ask?.() ?? null;
  } catch {
    return null;
  }
}

function put(id, rml) {
  if (shown.get(id) === rml) return;
  shown.set(id, rml);
  ui.setContent(menu, id, rml);
}

function mark(id, name, on) {
  const key = `${id} ${name}`;
  if (shown.get(key) === on) return;
  shown.set(key, on);
  ui.setClass(menu, id, name, on);
}

/** A row as view.js draws it. */
function item(row, selected, off) {
  const base = { kind: row.kind, label: row.label, selected, off, danger: row.danger };
  switch (row.kind) {
    case "link":
      return { ...base, value: told(row.summary) };
    case "action":
      return { ...base, value: row.value };
    case "switch":
      return { ...base, on: row.on, key: row.key };
    case "choice":
      return { ...base, value: row.options[row.index].label };
    case "slider":
      return { ...base, value: row.format(row.value), part: (row.value - row.from) / (row.to - row.from) };
    case "steps":
      return { ...base, count: row.count, most: row.most };
    case "pick":
      return { ...base, current: told(row.current) === true };
    default:
      return base;
  }
}

function place() {
  const at = told(position);
  if (at === null) return [];
  const fixed = (number) => number.toFixed(1);
  return [`${fixed(at.x)}  ${fixed(at.y)}  ${fixed(at.z)}`, `${told(heading) ?? 0}°`, told(clock) ?? ""];
}

function draw() {
  if (menu === null) return;
  const { page, row } = here();
  const reason = told(page.unavailable);
  const selected = page.rows.indexOf(row);
  const first = Math.max(0, Math.min(selected - Math.floor(SHOWN / 2), page.rows.length - SHOWN));
  const items = page.rows
    .slice(first, first + SHOWN)
    .map((each, at) => item(each, first + at === selected, reason !== null));
  const scroll =
    page.rows.length > SHOWN ? { from: first / page.rows.length, part: SHOWN / page.rows.length } : null;
  const able = page.rows.filter(picked);

  put("crumbs", view.crumbs([NAME, ...trail.slice(0, -1).map((step) => step.page.title)]));
  put("position", `${able.indexOf(row) + 1} / ${able.length}`);
  put("title", view.escaped(page.title));
  put("sub", view.escaped(told(page.sub) ?? ""));
  put("rows", view.rows(items, scroll));
  put("note", view.escaped(reason ?? row.note));
  put("where", look.where ? view.where(place()) : "");
  mark("where", "hidden", !look.where);
  put("said", view.escaped(status.text));
  mark("status", "shown", status.text !== "");
  mark("status", "failed", status.failed);
}

/** Stands the menu where the settings say, in the size and the colour they say. */
function restyle() {
  if (menu === null) return;
  const chosen = [look.side, look.size, look.accent];
  for (const name of LOOKS) mark("frame", name, chosen.includes(name));
  mark("frame", "fonts", ownFonts);
  draw();
}

function say(text, failed = false) {
  status = { text, failed, until: Date.now() + STATUS_FOR };
  draw();
}

/** Does what a row does, and says what came of it. A row may take its time: the menu goes on meanwhile. */
async function attempt(row, doing) {
  try {
    const said = await doing();
    say(typeof said === "string" ? said : `${row.label}: done`);
  } catch (error) {
    say(`${row.label}: ${error?.message ?? error}`, true);
  }
}

function turn(row, on) {
  attempt(row, async () => {
    await row.set(on);
    row.on = on;
    return `${row.label} ${on ? "on" : "off"}`;
  });
}

function choose(row, index) {
  attempt(row, async () => {
    await row.apply(row.options[index].value);
    row.index = index;
    return `${row.label}: ${row.options[index].label}`;
  });
}

function slide(row, value) {
  // Whole steps from the low end, so that many small steps do not drift off them.
  const stepped = row.from + Math.round((value - row.from) / row.step) * row.step;
  const next = Math.min(row.to, Math.max(row.from, Number(stepped.toFixed(6))));
  attempt(row, async () => {
    await row.apply(next);
    row.value = next;
    return `${row.label}: ${row.format(next)}`;
  });
}

function count(row, next) {
  const stars = Math.min(row.most, Math.max(0, next));
  attempt(row, async () => {
    await row.apply(stars);
    row.count = stars;
    return `${row.label}: ${stars}`;
  });
}

/** Whether the page shown does nothing now; it then says why. */
function barred() {
  const reason = told(here().page.unavailable);
  if (reason !== null) say(reason, true);
  return reason !== null;
}

function enter() {
  const { row } = here();
  if (row.kind === "link") {
    trail.push({ page: row.page, row: row.page.rows.find(picked) });
    refresh(row.page);
    draw();
    return;
  }
  if (barred()) return;
  if (row.kind === "action" || row.kind === "pick") attempt(row, row.run);
  else if (row.kind === "switch") turn(row, !row.on);
  else if (row.kind === "choice") choose(row, (row.index + 1) % row.options.length);
  // A slider that shows what the game has, as the hour does, has no value of its own to go back to.
  else if (row.kind === "slider" && row.read === null) slide(row, row.start);
  else if (row.kind === "steps") count(row, row.start);
}

function change(step) {
  const { row } = here();
  if (row.kind === "link" || row.kind === "action" || row.kind === "pick" || barred()) return;
  if (row.kind === "switch") turn(row, step > 0);
  else if (row.kind === "choice") choose(row, (row.index + step + row.options.length) % row.options.length);
  else if (row.kind === "slider") slide(row, row.value + step * row.step);
  else if (row.kind === "steps") count(row, row.count + step);
}

/** Asks the rows of a page that can tell how the game stands: another script, or the game, may have changed it. */
function refresh(page) {
  for (const row of page.rows) {
    if (!row.read) continue;
    Promise.resolve()
      .then(row.read)
      .then((now) => {
        if (row.kind === "switch") row.on = now === true;
        else if (row.kind === "slider") row.value = now;
        else row.count = now;
        draw();
      })
      // A row that cannot tell (its script is not loaded) says so when it is used.
      .catch(() => {});
  }
}

function open() {
  menu = ui.load("menu.rml");
  shown.clear();
  refresh(here().page);
  restyle();
}

function close() {
  ui.close(menu);
  menu = null;
  letGo = false;
}

/** Whether a key was pressed, or is held long enough to count again. */
function stepped(name) {
  if (keys.pressed(name)) {
    heldSince.set(name, Date.now());
    return true;
  }
  if (!keys.isDown(name)) return false;
  const now = Date.now();
  const since = heldSince.get(name) ?? now;
  if (now - since < REPEAT_AFTER) return false;
  heldSince.set(name, since + REPEAT_EVERY);
  return true;
}

function move(step) {
  const spot = here();
  const { rows } = spot.page;
  let at = rows.indexOf(spot.row);
  do at = (at + step + rows.length) % rows.length;
  while (!picked(rows[at]));
  spot.row = rows[at];
  draw();
}

function steer() {
  if (stepped("Down")) move(1);
  if (stepped("Up")) move(-1);
  if (stepped("Right")) change(1);
  if (stepped("Left")) change(-1);
  if (keys.pressed("Enter")) enter();
  if (keys.pressed("Backspace")) {
    if (trail.length > 1) {
      trail.pop();
      draw();
    } else {
      close();
    }
  }
}

/** Puts a row that keeps doing its thing back as the game would have it, with nothing asked of the game. */
function drop(row) {
  if (row.kind === "switch") row.on = false;
  else row.value = row.start;
}

/** The rows that keep doing their thing do it again. */
function hold(now) {
  const due = now - heldLast >= HOLD_EVERY;
  if (due) heldLast = now;
  for (const row of kept) {
    try {
      if (row.kind === "switch") {
        if (row.on && row.hold && (row.frame || due)) row.hold();
      } else if (row.frame && row.value !== row.start) {
        row.apply(row.value);
      }
    } catch (error) {
      drop(row);
      console.error(`menu: ${row.label} turned itself off: ${error?.message ?? error}`);
    }
  }
}

/** Every row of the game's pages back as the game would have it. The menu's own settings stay. */
async function reset() {
  let failed = 0;
  for (const row of every(root)) {
    if (row.own || !changed(row)) continue;
    try {
      if (row.kind === "switch") await row.set(false);
      else if (row.kind === "choice") await row.apply(row.options[0].value);
      else await row.apply(row.start);
    } catch {
      failed += 1;
    }
    if (row.kind === "switch") row.on = false;
    else if (row.kind === "choice") row.index = 0;
    else if (row.kind === "slider") row.value = row.start;
    else row.count = row.start;
  }
  if (failed > 0) throw new Error(`${failed} would not turn off`);
  return "Everything is off";
}

setTick(() => {
  // First, for the frame in which a key closes the menu too.
  if (menu !== null || !letGo) block();
  if (menu === null && !letGo) letGo = TAKEN.every((name) => !keys.isDown(name));
  if (keys.pressed(look.key)) {
    if (menu === null) open();
    else close();
  }
  const now = Date.now();
  if (menu !== null) {
    steer();
    if (status.text && now > status.until) say("");
    if (now - lookedLast >= LOOK_EVERY) {
      lookedLast = now;
      draw();
    }
  }
  hold(now);
});
