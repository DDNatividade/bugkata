import { giveUp as domainGiveUp } from '../domain/attempt.js';

/**
 * @param {{ log: import('../ports/index.js').AttemptLog,
 *   clock: import('../ports/index.js').Clock }} deps
 */
export function makeGiveUp({ log, clock }) {
  return async function giveUp() {
    const attempt = await log.current();
    if (!attempt) throw new Error('No tienes ningún intento abierto.');
    const updated = domainGiveUp(attempt, clock.now());
    await log.save(updated);
    return { exerciseId: updated.exerciseId };
  };
}
