// What several pages ask the game: who the player is, what they drive, where they stand.

export const ped = () => natives.getLocalPlayerPed();

/** The vehicle the player is in, or null on foot. */
export const vehicle = () => natives.getVehiclePedIsUsing(ped(), false);

/** What moves when the player is moved: the vehicle, with the player in it, or the player. */
export const body = () => vehicle() ?? ped();

export const position = () => natives.getEntityCoords(body(), true);

/** Where the player faces, in degrees from north, clockwise as a compass reads. */
export function heading() {
  // The game turns anticlockwise, in radians (build 1.0.2.1: `getEntityRotation` read in the running game).
  const degrees = (-natives.getEntityRotation(body(), 2).z * 180) / Math.PI;
  return ((Math.round(degrees) % 360) + 360) % 360;
}

/** Puts the player, with their vehicle, at a place. */
export function moveTo(place) {
  // As the noclip script moves the player: the three options true keep the ped's tasks and its vehicle.
  natives.setEntityCoordsNoOffset(body(), place, true, true, true, 0);
}

export const clock = () => {
  const two = (number) => String(number).padStart(2, "0");
  return `${two(natives.getClockHours())}:${two(natives.getClockMinutes())}`;
};
