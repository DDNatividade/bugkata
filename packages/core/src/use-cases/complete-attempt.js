import { MAX_HINTS } from '../domain/attempt.js';

/**
 * @param {{ log: import('../ports/index.js').AttemptLog,
 *   repo: import('../ports/index.js').ExerciseRepository }} deps
 */
export function makeCompleteAttempt({ log, repo }) {
  return async function completeAttempt() {
    const all = await log.list();
    let attempt;
    for (let i = all.length - 1; i >= 0; i--) {
      if (all[i].status === 'solved') { attempt = all[i]; break; }
    }
    if (!attempt) throw new Error('No hay ningún intento resuelto. Pasa los tests primero.');
    const exercise = await repo.get(attempt.exerciseId);
    const markdown = buildPostmortem(attempt, exercise);
    const filename = `postmortem-${attempt.exerciseId}-${attempt.startedAt.slice(0, 10)}.md`;
    return { markdown, filename };
  };
}

/**
 * @param {import('../domain/attempt.js').Attempt} attempt
 * @param {import('../domain/exercise.js').Exercise} exercise
 */
function buildPostmortem(attempt, exercise) {
  const start = new Date(attempt.startedAt);
  const end = new Date(/** @type {string} */ (attempt.finishedAt));
  const mins = Math.round((end.getTime() - start.getTime()) / 60_000);
  return [
    `# Postmortem: ${attempt.exerciseId}`,
    '',
    `**Categoría:** ${exercise.category}`,
    `**Duración:** ${mins} minutos`,
    `**Pistas usadas:** ${attempt.hintsUsed}/${MAX_HINTS}`,
    `**Intentos de check:** ${attempt.checks}`,
    '',
    '## Ticket',
    '',
    exercise.ticket
  ].join('\n');
}
