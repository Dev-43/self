export const LOGIN_MAX_ATTEMPTS = 5;
export const LOGIN_WINDOW_MS = 15 * 60_000; // 15 minutes
export const GENERIC_AUTH_ERROR = "Authentication failed.";
export const GENERIC_RATE_ERROR = "Too many sign-in attempts. Try again later.";

export function isAccountLocked(
  lockedUntil: Date | null | undefined,
  nowMs = Date.now(),
): boolean {
  return Boolean(lockedUntil && lockedUntil.getTime() > nowMs);
}

export function computeNextFailureState(
  currentFailedAttempts: number,
  nowMs = Date.now(),
): { failedAttempts: number; lockedUntil: Date | null } {
  const next = currentFailedAttempts + 1;
  if (next >= LOGIN_MAX_ATTEMPTS) {
    return {
      failedAttempts: next,
      lockedUntil: new Date(nowMs + LOGIN_WINDOW_MS),
    };
  }
  return {
    failedAttempts: next,
    lockedUntil: null,
  };
}
