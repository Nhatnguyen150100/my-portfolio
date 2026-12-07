export type RectLike = {
  left: number;
  top: number;
  width: number;
  height: number;
};

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Client (viewport) coordinates → coordinates inside `rect`, clamped. */
export function pointerToLocal(
  clientX: number,
  clientY: number,
  rect: RectLike,
): { x: number; y: number } {
  return {
    x: clamp(clientX - rect.left, 0, rect.width),
    y: clamp(clientY - rect.top, 0, rect.height),
  };
}
