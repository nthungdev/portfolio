import { describe, expect, it } from "vitest";
import { resolveGestureAxis } from "@/components/tour/tour-gesture";

describe("resolveGestureAxis", () => {
  it("returns null inside the 8px deadzone", () => {
    expect(resolveGestureAxis(0, 0)).toBeNull();
    expect(resolveGestureAxis(5, 6)).toBeNull();
    expect(resolveGestureAxis(8, 0)).toBeNull();
  });

  it("locks to x when horizontal movement dominates", () => {
    expect(resolveGestureAxis(12, 3)).toBe("x");
    expect(resolveGestureAxis(-15, -10)).toBe("x");
  });

  it("locks to y for downward swipes and none for upward swipes", () => {
    expect(resolveGestureAxis(2, 12)).toBe("y");
    expect(resolveGestureAxis(2, -12)).toBe("none");
  });
});
