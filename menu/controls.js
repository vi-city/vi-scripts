// The game's actions the menu's keys would start, turned off while the menu is open.
//
// larp gives the game a pad: the arrows are its d-pad, Enter is its A and Backspace its B. What those buttons do
// is the game's to say, and changes with what the player is doing (on foot, in a car, in a parachute). So every
// action that may be a button is turned off, and the ones known to be an axis or a trigger are left: with the menu
// open the player still walks, looks around, steers, aims and shoots.
//
// An action is known to the game by the hash of its name. One the game does not have is no error: turning it off
// does nothing (read in the game's handler of the command, build 1.0.2.1).

/** The player's own controls. */
const PLAYER = 0;

/** The game's hash of a name: Bob Jenkins' one-at-a-time, over the name in lower case. */
function hashed(name) {
  let hash = 0;
  for (const letter of name.toLowerCase()) {
    hash = (hash + letter.charCodeAt(0)) >>> 0;
    hash = (hash + (hash << 10)) >>> 0;
    hash = (hash ^ (hash >>> 6)) >>> 0;
  }
  hash = (hash + (hash << 3)) >>> 0;
  hash = (hash ^ (hash >>> 11)) >>> 0;
  return (hash + (hash << 15)) >>> 0;
}

/** Buttons the game's own scripts name. */
const NAMED = [
  "input_sprint",
  "input_jump",
  "input_duck",
  "input_enter",
  "input_pickup",
  "input_phone",
  "input_look_behind",
  "input_melee_attack",
  "input_melee_attack_light",
  "input_melee_block",
  "input_melee_grapple",
  "input_melee_grapple_attack",
  "input_interact_lockon",
  "input_interact_lockon_neg",
  "input_context",
  "input_context_a",
  "input_context_b",
  "input_context_x",
  "input_context_y",
  "input_context_rt",
  "input_context_secondary",
  "input_open_wheel_menu",
  "input_special_ability",
  "input_detonate",
  "input_inspect_zoom",
  "input_skip_cutscene",
  "input_minigame_quit",
  "input_veh_exit",
  "input_veh_handbrake",
  "input_veh_horn",
  "input_parachute_deploy",
  "input_parachute_detach",
  "input_game_menu_accept",
  "input_game_menu_cancel",
  "input_game_menu_up",
  "input_game_menu_down",
  "input_game_menu_left",
  "input_game_menu_right",
  "input_game_menu_tab_right",
  "input_game_menu_stick_up",
  "input_game_menu_stick_down",
  "input_game_menu_stick_left",
  "input_game_menu_stick_right",
];

/** Buttons by names the game may have, as the games before it did. */
const LIKELY = [
  "input_reload",
  "input_cover",
  "input_select_weapon",
  "input_next_weapon",
  "input_prev_weapon",
  "input_character_wheel",
  "input_weapon_wheel",
  "input_hud_special",
  "input_veh_headlight",
  "input_veh_radio_wheel",
  "input_veh_next_radio",
  "input_veh_prev_radio",
  "input_veh_duck",
  "input_veh_jump",
  "input_veh_cin_cam",
  "input_game_menu_tab_left",
  "input_game_menu_option",
];

/** Actions the game's scripts pass by a hash nobody has a name for: what each is, nobody knows either. */
const UNNAMED = [
  0xb2915fe0, 0xe61edb7c, 0x462cdb2c, 0x3a87b2d8, 0x597c337f, 0x09f2184e, 0x17da4117, 0xa5904329, 0x0ea7f792,
  0x4f754720, 0x5b52aeaf, 0x8eae0b66, 0xd0d80fbd, 0x1c698089, 0x2f342465, 0x8e0362ed, 0x953b1c10, 0x98f5e04c,
  0xa9f2f468,
];

const BLOCKED = [...NAMED.map(hashed), ...LIKELY.map(hashed), ...UNNAMED];

/** Turns the actions off for this frame: an action is off for the rest of the frame only. */
export function block() {
  for (const action of BLOCKED) natives.disableControlAction(PLAYER, action, true);
}
