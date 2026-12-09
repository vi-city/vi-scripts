// A menu in the game's picture: F4 opens and closes it.
//
// Up and Down move, Enter does a row (opens a page, does an action, turns a switch), Left and Right change a
// switch or a choice, Backspace goes back a page. What the rows are is in pages.js; how the menu looks is in
// menu.rml and menu.rcss.

import { HOLD_EVERY, root, switches } from "./pages.js";

const OPEN = "F4";
/** How many rows show at once; a longer page scrolls. */
const SHOWN = 9;
/** A key held this long starts repeating, this often: in milliseconds. */
const REPEAT_AFTER = 350;
const REPEAT_EVERY = 90;
/** How long the line that says what a row did stays: in milliseconds. */
const STATUS_FOR = 2500;

/** The document, while the menu is open. @type {number | null} */
let menu = null;
/** The pages from the first to the one shown, each with the row selected in it. */
const trail = [{ page: root, selected: 0 }];
let status = { text: "", failed: false, until: 0 };
let heldSince = new Map();
let heldLast = 0;

const here = () => trail[trail.length - 1];
const escaped = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function value(row) {
  if (row.kind === "link") return `<span class="value">›</span>`;
  if (row.kind === "switch") return `<span class="value${row.on ? " on" : ""}">${row.on ? "On" : "Off"}</span>`;
  if (row.kind === "choice") return `<span class="value">‹ ${escaped(row.options[row.index].label)} ›</span>`;
  return "";
}

function draw() {
  if (menu === null) return;
  const { page, selected } = here();
  const first = Math.max(0, Math.min(selected - Math.floor(SHOWN / 2), page.rows.length - SHOWN));
  const shown = page.rows.slice(first, first + SHOWN);
  const rows = shown.map((row, at) => {
    const chosen = first + at === selected ? " selected" : "";
    return `<div class="row${chosen}"><span>${escaped(row.label)}</span>${value(row)}</div>`;
  });
  if (first > 0) rows.unshift(`<div class="more">more above</div>`);
  if (first + SHOWN < page.rows.length) rows.push(`<div class="more">more below</div>`);

  ui.setContent(menu, "path", escaped(trail.map((step) => step.page.title).join("  ›  ")));
  ui.setContent(menu, "rows", rows.join(""));
  ui.setContent(menu, "note", escaped(page.rows[selected].note));
  ui.setContent(menu, "status", escaped(status.text));
  ui.setClass(menu, "status", "failed", status.failed);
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

function pick(row, step) {
  row.index = (row.index + step + row.options.length) % row.options.length;
  const option = row.options[row.index];
  attempt(row, async () => {
    await row.apply(option.value);
    return `${row.label}: ${option.label}`;
  });
}

function enter() {
  const step = here();
  const row = step.page.rows[step.selected];
  if (row.kind === "link") {
    trail.push({ page: row.page, selected: 0 });
    refresh(row.page);
    draw();
  } else if (row.kind === "action") {
    attempt(row, row.run);
  } else if (row.kind === "switch") {
    turn(row, !row.on);
  } else {
    pick(row, 1);
  }
}

function change(step) {
  const { page, selected } = here();
  const row = page.rows[selected];
  if (row.kind === "switch") turn(row, step > 0);
  else if (row.kind === "choice") pick(row, step);
}

/** Asks the switches of a page that can tell how they stand: another script may have turned one meanwhile. */
function refresh(page) {
  for (const row of page.rows) {
    if (row.kind !== "switch" || !row.read) continue;
    Promise.resolve()
      .then(row.read)
      .then((on) => {
        if (row.on === on) return;
        row.on = on;
        draw();
      })
      // A switch that cannot tell (its script is not loaded) says so when it is turned.
      .catch(() => {});
  }
}

function open() {
  menu = ui.load("menu.rml");
  refresh(here().page);
  draw();
}

function close() {
  ui.close(menu);
  menu = null;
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
  const place = here();
  place.selected = (place.selected + step + place.page.rows.length) % place.page.rows.length;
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

/** The switches that are on do their thing again, whether the menu is open or not. */
function hold() {
  const now = Date.now();
  if (now - heldLast < HOLD_EVERY) return;
  heldLast = now;
  for (const row of switches()) {
    if (!row.on || !row.hold) continue;
    try {
      row.hold();
    } catch (error) {
      row.on = false;
      console.error(`menu: ${row.label} turned itself off: ${error?.message ?? error}`);
    }
  }
}

setTick(() => {
  if (keys.pressed(OPEN)) {
    if (menu === null) open();
    else close();
  }
  if (menu !== null) {
    steer();
    if (status.text && Date.now() > status.until) say("");
  }
  hold();
});
