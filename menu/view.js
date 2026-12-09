// What the menu shows, as RML: values in, text out. Nothing here knows of the game or of `ui`.

export const escaped = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const text = (said) => `<div class="text">${escaped(said)}</div>`;
const percent = (part) => `${Math.round(Math.max(0, Math.min(1, part)) * 100)}%`;

/** What stands at the right of a row: its value, drawn by its kind. */
function value(item) {
  const hot = item.selected && !item.off;
  switch (item.kind) {
    case "link":
      return `${item.value ? text(item.value) : ""}<div class="chevron">›</div>`;
    case "action":
      return item.value ? text(item.value) : "";
    case "switch": {
      const on = item.on ? " on" : "";
      const key = item.key ? `<div class="key">${escaped(item.key)}</div>` : "";
      return `${key}<div class="state${on}">${item.on ? "On" : "Off"}</div><div class="toggle${on}"><div class="knob"/></div>`;
    }
    case "choice":
      return hot
        ? `<div class="chevron">‹</div>${text(item.value)}<div class="chevron">›</div>`
        : text(item.value);
    case "slider":
      return `<div class="slider"><div class="fill" style="width: ${percent(item.part)};"/></div>${text(item.value)}`;
    case "steps": {
      const pips = Array.from(
        { length: item.most },
        (_, at) => `<div class="pip${at < item.count ? " on" : ""}"/>`,
      );
      return `<div class="pips">${pips.join("")}</div>${text(item.count)}`;
    }
    case "pick":
      return item.current ? `<div class="tick"/>` : "";
    default:
      return "";
  }
}

function row(item) {
  if (item.kind === "header") return `<div class="section">${escaped(item.label)}</div>`;
  const classes = ["row", item.selected && "selected", item.off && "off", item.danger && "danger"].filter(Boolean);
  const shown = value(item);
  return `<div class="${classes.join(" ")}"><div class="label">${escaped(item.label)}</div>${
    shown ? `<div class="value">${shown}</div>` : ""
  }</div>`;
}

/**
 * The rows shown, and how far down the page they are: `scroll` is where the shown part begins and how much of the
 * page it is, each from 0 to 1, or null for a page that shows whole.
 */
export function rows(items, scroll) {
  const bar = scroll
    ? `<div class="track"><div class="thumb" style="top: ${percent(scroll.from)}; height: ${percent(scroll.part)};"/></div>`
    : "";
  return items.map(row).join("") + bar;
}

/** The pages above the one shown, the menu's own name first. */
export function crumbs(names) {
  const last = names.length - 1;
  return names
    .map((name, at) => `<span class="${at === last ? "last" : "above"}">${escaped(name)}</span>`)
    .join(`<span class="slash">  /  </span>`);
}

/** The line that says where the player is: its first part stands out. */
export function where(parts) {
  return parts
    .map((part, at) => `<div class="${at === 0 ? "part first" : "part"}">${escaped(part)}</div>`)
    .join("");
}
