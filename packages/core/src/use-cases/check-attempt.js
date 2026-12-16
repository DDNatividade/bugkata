import { recordCheck } from '../domain/attempt.js';
import { targetPassed } from '../domain/test-result.js';

/**
 * @param {{ repo: import('../ports/index.js').ExerciseRepository,
 *   workspace: import('../ports/index.js').Workspace,
 *   log: import('../ports/index.js').AttemptLog,
 *   runner: import('../ports/index.js').TestRunner,
 *   clock: import('../ports/index.js').Clock }} deps
 */
export function makeCheckAttempt({ repo, workspace, log, runner, clock }) {
  return async function checkAttempt() {
    const attempt = await log.current();
    if (!attempt) throw new Error('No tienes ningún intento abierto.');
    const exercise = await repo.get(attempt.exerciseId);
    const workdir = workspace.workdirFor(attempt.exerciseId);
    const result = await runner.run(workdir);
    const passed = targetPassed(result, exercise.targetTest);
    const updated = recordCheck(attempt, passed, clock.now());
    await log.save(updated);
    return { result, passed };
  };
}
