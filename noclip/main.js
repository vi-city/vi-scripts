// Noclip: the player flies where the camera looks, through walls, and nothing hurts them.
//
// F3: on and off; or from a snippet or an agent: (await import("script:noclip")).toggle()
// While on: W A S D (or the left stick) to fly, Space up, Ctrl down, Shift faster. The ped does nothing of its own
// with those keys meanwhile: it does not walk on the spot, jump, duck, hit or shoot.

const TOGGLE = "F3";
const UP = "Space";
const DOWN = "Ctrl";
const FASTER = "Shift";

// A pad's sticks, by the hashes of the game's own actions (from the native catalog): forward is below zero, right
// above.
const INPUT_MOVE_UD = 0xfda83190;
const INPUT_MOVE_LR = 0x4d8fb4c1;
/**
 * What the ped would do of its own with the keys and buttons the flying uses, by the hashes of the game's actions
 * (the names are those its own scripts use). The camera and the menus are not among them.
 */
const PED_ACTIONS = [
  INPUT_MOVE_UD,
  INPUT_MOVE_LR,
  0xd9d0e1c0, // input_jump
  0x8ffc75d6, // input_sprint
  0xdb096b85, // input_duck
  0x07ce1e61, // input_attack
  0xf84fa74f, // input_aim
  0x406adfae, // input_accurate_aim
  0xb2f377e8, // input_melee_attack
  0x215bd5f2, // input_melee_attack_light
  0xb5eeefb7, // input_melee_block
  0x2277fae9, // input_melee_grapple
  0xadeaf48c, // input_melee_grapple_attack
  0xcefd9220, // input_enter
  0xe6360a8e, // input_pickup
  0xf8982f00, // input_interact_lockon
  0x26a18f47, // input_interact_lockon_neg
  0xb73bca77, // input_context
  0x5181713d, // input_context_a
  0x3b24c470, // input_context_b
  0xe3bf959b, // input_context_x
  0xd51b784f, // input_context_y
  0xc13a6564, // input_context_lt
  0x07b8beaf, // input_context_rt
  0xf19be385, // input_context_secondary
  0xac4bd4f1, // input_open_wheel_menu
  0xcee12b50, // input_special_ability
  0x73846677, // input_detonate
];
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

export function isOn() {
  return on;
}

export function toggle() {
  on = !on;
  if (on) {
    ped = natives.getLocalPlayerPed();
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
  const now = natives.getLocalPlayerPed();
  if (now === null) return;
  if (now !== ped) {
    ped = now;
    hold(ped, true);
  }
  const { yaw, forward, right } = camera();
  const ahead = axis(-natives.getControlNormal(PLAYER, INPUT_MOVE_UD), "S", "W");
  const aside = axis(natives.getControlNormal(PLAYER, INPUT_MOVE_LR), "A", "D");
  // After the stick is read: an action is off for the rest of the frame only, so every frame turns them off again.
  for (const action of PED_ACTIONS) natives.disableControlAction(PLAYER, action, true);
  const rise = key(UP) - key(DOWN);
  const step = SPEED * (keys.isDown(FASTER) ? FAST : 1) * natives.getFrameTime();

  const at = natives.getEntityCoords(ped, true);
  const to = {
    x: at.x + (forward.x * ahead + right.x * aside) * step,
    y: at.y + (forward.y * ahead + right.y * aside) * step,
    z: at.z + (forward.z * ahead + rise) * step,
  };
  natives.setEntityCoordsNoOffset(ped, to, true, true, true, 0);
  natives.setEntityHeadingRadians(ped, yaw);
}

setTick(() => {
  // Once a press: held down, the key turns it over once.
  const held = keys.isDown(TOGGLE);
  if (held && !toggleHeld) toggle();
  toggleHeld = held;
  if (on) fly();
});
