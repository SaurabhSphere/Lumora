import { getSetting, setSetting } from "./db";

export interface LockoutState {
  attempts: number;
  lockoutUntil: number; // Unix timestamp in ms, or 0 if none
}

export const getLockoutState = async (): Promise<LockoutState> => {
  const attemptsStr = await getSetting("lockout_attempts", "0");
  const untilStr = await getSetting("lockout_until", "0");
  
  const attempts = parseInt(attemptsStr, 10) || 0;
  const lockoutUntil = parseInt(untilStr, 10) || 0;

  return { attempts, lockoutUntil };
};

export const recordFailedAttempt = async (): Promise<LockoutState> => {
  const currentState = await getLockoutState();
  const nextAttempts = currentState.attempts + 1;
  
  let cooldownMs = 0;
  if (nextAttempts === 5) {
    cooldownMs = 30 * 1000; // 30 seconds
  } else if (nextAttempts === 6) {
    cooldownMs = 60 * 1000; // 60 seconds
  } else if (nextAttempts === 7) {
    cooldownMs = 300 * 1000; // 5 minutes
  } else if (nextAttempts >= 8) {
    cooldownMs = 900 * 1000; // 15 minutes
  }

  const nextUntil = cooldownMs > 0 ? Date.now() + cooldownMs : 0;

  await setSetting("lockout_attempts", nextAttempts.toString());
  await setSetting("lockout_until", nextUntil.toString());

  return { attempts: nextAttempts, lockoutUntil: nextUntil };
};

export const resetLockout = async (): Promise<void> => {
  await setSetting("lockout_attempts", "0");
  await setSetting("lockout_until", "0");
};
