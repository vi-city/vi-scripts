// Markers in the world: F5 puts one where the player stands, F6 takes them all away. A marker is a label drawn in
// the game's picture where its place is on the screen, with how far it is, and it fades when something stands
// between it and the camera.
//
// The label is laid over the finished picture: it is hidden as a whole when the line from the camera to its place
// is blocked, and not cut along the edge of what blocks it.

const PLACE = "F5";
const CLEAR = "F6";
/** As many as marker.rml has elements for. */
const MOST = 8;
/** What a probe hits, as the game's own scripts ask for everything: every flag. */
const EVERYTHING = -1;
/** A probe that ends this near the marker's place, in metres, reached it: the ground under a marker is no wall. */
const REACHED = 0.75;

/** The document. @type {number | null} */
let labels = null;
/** The markers placed, each at the element of its number. @type {({ at: Vector3, shown: object } | null)[]} */
const markers = new Array(MOST).fill(null);
let placed = 0;

const apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

/** Tells the document only what changed: a marker that stands still on the screen costs nothing. */
function show(number, marker, next) {
  const id = `m${number}`;
  const { shown } = marker;
  if (next.left !== shown.left) ui.setStyle(labels, id, "left", next.left);
  if (next.top !== shown.top) ui.setStyle(labels, id, "top", next.top);
  if (next.hidden !== shown.hidden) ui.setClass(labels, id, "hidden", next.hidden);
  if (next.far !== shown.far) ui.setContent(labels, `${id}-far`, next.far);
  marker.shown = next;
}

/** Whether something stands between the camera and the place. */
function blocked(camera, at, player) {
  const probe = natives.startExpensiveSynchronousShapeTestLosProbe(camera, at, EVERYTHING, player, 0);
  const [, hit, end] = natives.getShapeTestResult(probe, false);
  return hit && apart(end, at) > REACHED;
}

function follow(number, marker, camera, player) {
  // 0 to 1 across the picture and down it; false when the place is behind the camera or out of the picture.
  const [onScreen, x, y] = natives.getScreenCoordFromWorldCoord(marker.at);
  const hidden = !onScreen || blocked(camera, marker.at, player);
  show(number, marker, {
    // A marker that is hidden keeps its last place, and fades there.
    left: onScreen ? `${(x * 100).toFixed(2)}%` : marker.shown.left,
    top: onScreen ? `${(y * 100).toFixed(2)}%` : marker.shown.top,
    hidden,
    far: `${Math.round(apart(camera, marker.at))} m`,
  });
}

function place() {
  const player = natives.getLocalPlayerPed();
  if (player === null) return;
  if (labels === null) labels = ui.load("marker.rml");
  const number = placed % MOST;
  placed += 1;
  markers[number] = { at: natives.getEntityCoords(player, true), shown: {} };
  ui.setContent(labels, `m${number}-name`, `Marker ${placed}`);
  ui.setClass(labels, `m${number}`, "away", false);
}

function clear() {
  if (labels !== null) ui.close(labels);
  labels = null;
  markers.fill(null);
}

setTick(() => {
  if (keys.pressed(PLACE)) place();
  if (keys.pressed(CLEAR)) clear();
  if (labels === null) return;
  const camera = natives.getFinalRenderedCamCoord();
  const player = natives.getLocalPlayerPed();
  markers.forEach((marker, number) => {
    if (marker) follow(number, marker, camera, player);
  });
});
