export type GestureAxis = "x" | "y" | "none";

export const GESTURE_DEADZONE_PX = 8;

export function resolveGestureAxis(dx: number, dy: number): GestureAxis | null {
  if (Math.hypot(dx, dy) <= GESTURE_DEADZONE_PX) return null;
  if (Math.abs(dx) > Math.abs(dy)) return "x";
  return dy > 0 ? "y" : "none";
}
