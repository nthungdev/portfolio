import { describe, expect, it } from "vitest";
import {
  computeCardPose,
  VISIBLE_BEHIND,
} from "@/components/time-machine/card-pose";

describe("computeCardPose", () => {
  it("places the active card at the front origin with full opacity and pointer events", () => {
    expect(computeCardPose(0)).toEqual({
      visible: true,
      transform: "translate3d(0,0.0px,0.0px)",
      opacity: "1.000",
      dim: "0.000",
      zIndex: "100",
      pointerEvents: "auto",
      front: true,
    });
  });

  it("recedes cards behind the front and fades past distance 6", () => {
    const mid = computeCardPose(3);
    expect(mid.visible).toBe(true);
    expect(mid.transform).toBe("translate3d(0,-138.0px,-450.0px)");
    expect(mid.opacity).toBe("1.000");
    expect(mid.dim).toBe("0.420");
    expect(mid.front).toBe(false);

    const far = computeCardPose(6.5);
    expect(far.visible).toBe(true);
    expect(far.opacity).toBe("0.500");
    expect(far.dim).toBe("0.850");
  });

  it("scales out cards passed in front and disables pointer events past -0.3", () => {
    const near = computeCardPose(-0.2);
    expect(near.visible).toBe(true);
    expect(near.front).toBe(true);
    expect(near.pointerEvents).toBe("auto");

    const passed = computeCardPose(-0.5);
    expect(passed.visible).toBe(true);
    expect(passed.front).toBe(false);
    expect(passed.pointerEvents).toBe("none");
    expect(passed.opacity).toBe("0.300");
  });

  it("hides cards outside the visible window", () => {
    expect(computeCardPose(-1.21).visible).toBe(false);
    expect(computeCardPose(VISIBLE_BEHIND + 0.01).visible).toBe(false);
  });
});
