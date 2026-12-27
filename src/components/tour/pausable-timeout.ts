export interface PausableTimeoutState {
  ms: number;
  resetKey: unknown;
  remaining: number;
  fired: boolean;
}

export function createPausableTimeoutState(
  ms: number,
  resetKey: unknown,
): PausableTimeoutState {
  return { ms, resetKey, remaining: ms, fired: false };
}

export function syncPausableTimeoutState(
  state: PausableTimeoutState,
  ms: number,
  resetKey: unknown,
): void {
  if (state.ms !== ms || state.resetKey !== resetKey) {
    state.ms = ms;
    state.resetKey = resetKey;
    state.remaining = ms;
    state.fired = false;
  }
}

export function deductElapsedTime(
  state: PausableTimeoutState,
  elapsedMs: number,
): void {
  state.remaining = Math.max(0, state.remaining - elapsedMs);
}
