/**
 * @typedef {'in_progress' | 'solved' | 'given_up'} AttemptStatus
 * @typedef {{ exerciseId: string, startedAt: string, hintsUsed: number,
 *   checks: number, status: AttemptStatus, finishedAt?: string }} Attempt
 */

export const MAX_HINTS = 3;

/** @param {string} exerciseId @param {Date} now @returns {Attempt} */
export function newAttempt(exerciseId, now) {
  return { exerciseId, startedAt: now.toISOString(), hintsUsed: 0, checks: 0, status: 'in_progress' };
}

/** @param {Attempt} attempt @returns {Attempt} */
export function useHint(attempt) {
  assertInProgress(attempt);
  if (attempt.hintsUsed >= MAX_HINTS) throw new Error('No quedan pistas.');
  return { ...attempt, hintsUsed: attempt.hintsUsed + 1 };
}

/** @param {Attempt} attempt @param {boolean} passed @param {Date} now @returns {Attempt} */
export function recordCheck(attempt, passed, now) {
  assertInProgress(attempt);
  const next = { ...attempt, checks: attempt.checks + 1 };
  return passed ? { ...next, status: 'solved', finishedAt: now.toISOString() } : next;
}

/** @param {Attempt} attempt @param {Date} now @returns {Attempt} */
export function giveUp(attempt, now) {
  assertInProgress(attempt);
  return { ...attempt, status: 'given_up', finishedAt: now.toISOString() };
}

/** @param {Attempt} attempt */
function assertInProgress(attempt) {
  if (attempt.status !== 'in_progress') throw new Error(`El intento ya está cerrado (${attempt.status}).`);
}
