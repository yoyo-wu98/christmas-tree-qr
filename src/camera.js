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

// Use the largest silhouette along the whole arc, including the crown at ~25°.
// Pixel alignment is chosen before motion and cannot change with camera angle.
export function cameraFrame(width, height, modules, cell) {
  const fit = Math.min(width / 7.85, height / 9.38);
  const step = Math.floor(fit * cell);
  const align = step >= fit * cell * 0.95;
  const scale = align ? step / cell : fit;
  return {
    height: height / scale,
    width: width / scale,
    dx: align ? ((width - modules * step) % 2) / (2 * scale) : 0,
    dy: align ? ((height - modules * step) % 2) / (2 * scale) : 0,
  };
}

// Integrated smoothstep velocity. Only ease the first and last 12% of time.
// entry is the initial speed in fractions of the remaining arc per duration.
export function flightProgress(t, entry = 0) {
  const ramp = 0.12;
  const speed = (1 - (entry * ramp) / 2) / (1 - ramp);
  if (t < ramp) return entry * t + (speed - entry) * ramp * rampArea(t / ramp);
  if (t > 1 - ramp) return 1 - speed * ramp * rampArea((1 - t) / ramp);
  return (entry * ramp) / 2 + speed * (t - ramp / 2);
}

function rampArea(u) {
  return u * u * u * (1 - u / 2);
}
