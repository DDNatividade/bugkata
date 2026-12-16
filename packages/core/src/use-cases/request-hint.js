import { useHint, MAX_HINTS } from '../domain/attempt.js';

/**
 * @param {{ repo: import('../ports/index.js').ExerciseRepository,
 *   log: import('../ports/index.js').AttemptLog }} deps
 */
export function makeRequestHint({ repo, log }) {
  return async function requestHint() {
    const attempt = await log.current();
    if (!attempt) throw new Error('No tienes ningún intento abierto.');
    const exercise = await repo.get(attempt.exerciseId);
    const updated = useHint(attempt);
    await log.save(updated);
    return { hint: exercise.hints[updated.hintsUsed - 1], hintsLeft: MAX_HINTS - updated.hintsUsed };
  };
}
