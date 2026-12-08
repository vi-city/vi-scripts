// Noclip: the player flies where the camera looks, through walls, and nothing hurts them.
//
// F6: on and off; or from a snippet or an agent: (await import("script:noclip")).toggle()
// While on: W A S D (or the left stick) to fly, Space up, Ctrl down, Shift faster.

const TOGGLE = "F6";
const UP = "Space";
const DOWN = "Ctrl";
const FASTER = "Shift";

// A pad's sticks, by the hashes of the game's own actions (from the native catalog): forward is below zero, right
// above.
const INPUT_MOVE_UD = 0xfda83190;
const INPUT_MOVE_LR = 0x4d8fb4c1;
/** The player's own controls. */
const PLAYER = 0;
/** Yaw about z, then pitch about x: the order the camera's rotation is asked in. */
const ROTATION_ORDER = 2;
/** Metres a second, and how many times that with Shift. */
const SPEED = 12;
const FAST = 4;

let on = false;
let toggleHeld = false;
/** The ped flying, held through walls. @type {Entity | null} */
let ped = null;

const key = (name) => (keys.isDown(name) ? 1 : 0);
/** The stick's value, or the keys' where the stick is at rest. */
const axis = (stick, less, more) => (Math.abs(stick) > 0.1 ? stick : key(more) - key(less));

/**
 * Where the camera looks, and its right, flat on the ground, as unit vectors. This build gives angles in radians,
 * not degrees: a ped's heading of 2.607 came with the game's own forward vector (-sin 2.607, cos 2.607), seen live.
 */
function camera() {
  const rotation = natives.getGameplayCamRot(ROTATION_ORDER);
  const [pitch, yaw] = [rotation.x, rotation.z];
  return {
    yaw,
    forward: { x: -Math.sin(yaw) * Math.cos(pitch), y: Math.cos(yaw) * Math.cos(pitch), z: Math.sin(pitch) },
    right: { x: Math.cos(yaw), y: Math.sin(yaw), z: 0 },
  };
}

/** Lets the ped go through everything, and fall no more; or gives that back. */
function hold(target, flying) {
  natives.setEntityCollision(target, !flying, !flying, !flying);
  natives.freezeEntityPosition(target, flying);
  natives.setEntityInvincible(target, flying);
}

export function toggle() {
  on = !on;
  if (on) {
    ped = natives.playerPedId();
    if (ped === null) {
      on = false;
      return "noclip: no player to fly";
    }
    hold(ped, true);
  } else if (ped !== null) {
    hold(ped, false);
    ped = null;
  }
  console.log(`noclip ${on ? "on" : "off"}`);
  return on ? "noclip on" : "noclip off";
}

function fly() {
  // The ped is replaced when a save loads: the one held may be gone.
  const now = natives.playerPedId();
  if (now === null) return;
  if (now !== ped) {
    ped = now;
    hold(ped, true);
  }
  const { yaw, forward, right } = camera();
  const ahead = axis(-natives.getControlNormal(PLAYER, INPUT_MOVE_UD), "S", "W");
  const aside = axis(natives.getControlNormal(PLAYER, INPUT_MOVE_LR), "A", "D");
  const rise = key(UP) - key(DOWN);
  const step = SPEED * (keys.isDown(FASTER) ? FAST : 1) * natives.getFrameTime();

  const at = natives.getEntityCoords(ped, true);
  const to = {
    x: at.x + (forward.x * ahead + right.x * aside) * step,
    y: at.y + (forward.y * ahead + right.y * aside) * step,
    z: at.z + (forward.z * ahead + rise) * step,
  };
  natives.setEntityCoordsNoOffset(ped, to, true, true, true, 0);
  natives.setEntityHeading(ped, yaw);
}

setTick(() => {
  // Once a press: held down, F6 turns it over once.
  const held = keys.isDown(TOGGLE);
  if (held && !toggleHeld) toggle();
  toggleHeld = held;
  if (on) fly();
});
