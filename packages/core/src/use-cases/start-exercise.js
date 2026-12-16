import { newAttempt } from '../domain/attempt.js';

/**
 * @param {{ repo: import('../ports/index.js').ExerciseRepository,
 *   workspace: import('../ports/index.js').Workspace,
 *   log: import('../ports/index.js').AttemptLog,
 *   clock: import('../ports/index.js').Clock }} deps
 */
export function makeStartExercise({ repo, workspace, log, clock }) {
  /** @param {string} id */
  return async function startExercise(id) {
    const open = await log.current();
    if (open?.status === 'in_progress') {
      throw new Error(`Ya tienes un intento abierto (${open.exerciseId}). Termínalo o ríndete antes.`);
    }
    const exercise = await repo.get(id);
    const workdir = await workspace.materialize(exercise, await repo.bugPatch(id));
    const attempt = newAttempt(id, clock.now());
    await log.save(attempt);
    return { ticket: exercise.ticket, timeboxMinutes: exercise.timeboxMinutes, workdir };
  };
}
