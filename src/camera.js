const quarter = Math.PI / 2;
export const frontPitch = 0.201;

// Each quarter turn keeps the QR grid square to the screen. Pick a 45°–135°
// arc in the current orbit direction, then keep that endpoint through reversals.
export function overheadHeading(yaw, direction) {
  return (Math.round(yaw / quarter) + (direction < 0 ? -1 : 1)) * quarter;
}

// The caller eases progress once. The two angles must never ease independently.
export function cameraAngles(yaw, heading, progress) {
  return {
    turn: yaw + (heading - yaw) * progress,
    theta: frontPitch + (quarter - frontPitch) * progress,
  };
}
