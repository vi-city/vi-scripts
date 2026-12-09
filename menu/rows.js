// The kinds of row a page is made of.
//
// A header names a group and cannot be picked. A link opens another page. An action does a thing once. A switch is
// on or off. A choice is one of a few values. A slider is a number between two ends. Steps are a small whole number
// shown as pips. A pick is one of a list of which one is in force.
//
// What a row keeps doing: the game's own scripts set most states back, so a switch that is on does its thing again
// (`hold`) every HOLD_EVERY milliseconds, or every frame when `frame` says so; a slider whose `frame` is set applies
// its value every frame while that is not the value it began with.

/** How often a row that holds does its thing again, in milliseconds. */
export const HOLD_EVERY = 750;

export const header = (label) => ({ kind: "header", label });

/** `summary` says in a word or two how the page stands, beside the link. */
export const link = (label, note, page, summary = null) => ({ kind: "link", label, note, page, summary });

/** `more.danger` marks an action that takes something away; `more.value` is a text beside it. */
export const action = (label, note, run, more = {}) => ({ kind: "action", label, note, run, ...more });

export const toggle = (label, note, { set, hold = null, read = null, frame = false, key = null }) => ({
  kind: "switch",
  label,
  note,
  on: false,
  set,
  hold,
  read,
  frame,
  key,
});

/** `options` are `{ label, value }`; the first is how the game stands before the row is touched. */
export const choice = (label, note, options, apply) => ({ kind: "choice", label, note, options, index: 0, apply });

/** `read` gives the value the game has now, asked when the page opens. */
export const slider = (label, note, { from, to, step, start, format, apply, frame = false, read = null }) => ({
  kind: "slider",
  label,
  note,
  from,
  to,
  step,
  start,
  value: start,
  format,
  apply,
  frame,
  read,
});

export const steps = (label, note, { most, start, apply, read = null }) => ({
  kind: "steps",
  label,
  note,
  most,
  start,
  count: start,
  apply,
  read,
});

/** `current` says whether this one is in force now. */
export const pick = (label, note, run, current) => ({ kind: "pick", label, note, run, current });

/** Whether a row can be picked. */
export const picked = (row) => row.kind !== "header";

/** Every row of a page and of the pages under it. */
export function every(page) {
  return page.rows.flatMap((row) => (row.kind === "link" ? every(row.page) : [row]));
}

/** Whether a row stands other than the game would have it. */
export function changed(row) {
  if (row.kind === "switch") return row.on;
  if (row.kind === "choice") return row.index !== 0;
  // A slider that shows what the game has, as the hour does, is never off its own value.
  if (row.kind === "slider") return row.read === null && row.value !== row.start;
  if (row.kind === "steps") return row.count !== row.start;
  return false;
}

/** How many rows of a page stand other than the game would have them, as a link says it: `3 on`, or nothing. */
export const active = (page) => () => {
  const count = every(page).filter(changed).length;
  return count > 0 ? `${count} on` : "";
};
