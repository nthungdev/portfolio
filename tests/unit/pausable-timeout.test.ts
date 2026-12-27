import { describe, expect, it } from "vitest";
import {
  createPausableTimeoutState,
  deductElapsedTime,
  syncPausableTimeoutState,
} from "@/components/tour/pausable-timeout";

describe("pausable timeout state", () => {
  it("preserves remaining duration across pause and resume when resetKey is unchanged", () => {
    const state = createPausableTimeoutState(2000, 0);
    deductElapsedTime(state, 750);
    syncPausableTimeoutState(state, 2000, 0);
    expect(state.remaining).toBe(1250);
    expect(state.fired).toBe(false);
  });

  it("resets remaining duration and fired flag when resetKey changes while paused", () => {
    const state = createPausableTimeoutState(2000, 0);
    deductElapsedTime(state, 1600);
    state.fired = true;

    // Pause effect runs with new resetKey while run is false.
    syncPausableTimeoutState(state, 2000, 1);
    expect(state.remaining).toBe(2000);
    expect(state.fired).toBe(false);

    // Subsequent resume with the same resetKey keeps the freshly reset duration.
    syncPausableTimeoutState(state, 2000, 1);
    expect(state.remaining).toBe(2000);
    expect(state.fired).toBe(false);
  });

  it("resets remaining duration when ms changes while paused or running", () => {
    const state = createPausableTimeoutState(2200, 0);
    deductElapsedTime(state, 900);
    syncPausableTimeoutState(state, 1500, 0);
    expect(state.remaining).toBe(1500);
    expect(state.fired).toBe(false);
  });

  it("clamps remaining duration at zero on cleanup after full elapsed time", () => {
    const state = createPausableTimeoutState(500, 0);
    deductElapsedTime(state, 800);
    expect(state.remaining).toBe(0);
  });
});
