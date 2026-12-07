/**
 * Offset to apply to a magnetic element given the pointer's distance from
 * its centre. Linear pull by `strength`, length capped at `max` px.
 */
export function magneticOffset(
  dx: number,
  dy: number,
  strength: number,
  max: number,
): { x: number; y: number } {
  const x = dx * strength;
  const y = dy * strength;
  const length = Math.hypot(x, y);
  if (length === 0 || length <= max) return { x, y };
  const k = max / length;
  return { x: x * k, y: y * k };
}
