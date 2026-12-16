import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeStartExercise } from '../src/use-cases/start-exercise.js';
import { makeRequestHint } from '../src/use-cases/request-hint.js';
import { makeCheckAttempt } from '../src/use-cases/check-attempt.js';
import { makeCompleteAttempt } from '../src/use-cases/complete-attempt.js';
import { validExercise } from './fixtures.js';

function makeInMemoryLog() {
  const log = /** @type {any[]} */ ([]);
  return {
    save: async (a) => { log.push({ ...a }); },
    current: async () => {
      for (let i = log.length - 1; i >= 0; i--) {
        if (log[i].status === 'in_progress') return log[i];
      }
      return undefined;
    },
    list: async () => [...log]
  };
}

test('flujo completo: start → hint → check(falla) → check(pasa) → done', async () => {
  const ex = validExercise();
  const memLog = makeInMemoryLog();
  let checkCount = 0;

  const deps = {
    repo: { get: async () => ex, list: async () => [ex], bugPatch: async () => 'PATCH' },
    workspace: {
      materialize: async (e) => `/tmp/ws-${e.id}`,
      workdirFor: (id) => `/tmp/ws-${id}`
    },
    log: memLog,
    runner: {
      run: async () => {
        checkCount += 1;
        const pass = checkCount >= 2;
        return {
          version: /** @type {const} */ (2),
          status: /** @type {const} */ (pass ? 'pass' : 'fail'),
          tests: [{ name: ex.targetTest, status: /** @type {const} */ (pass ? 'pass' : 'fail') }]
        };
      }
    },
    clock: { now: () => new Date() }
  };

  const { ticket, workdir } = await makeStartExercise(deps)('cap-filtro-001');
  assert.ok(ticket.length > 0);
  assert.ok(workdir.includes('cap-filtro-001'));

  const { hint, hintsLeft } = await makeRequestHint(deps)();
  assert.equal(hint, ex.hints[0]);
  assert.equal(hintsLeft, 2);

  const fail = await makeCheckAttempt(deps)();
  assert.equal(fail.passed, false);

  const pass = await makeCheckAttempt(deps)();
  assert.equal(pass.passed, true);

  const { markdown, filename } = await makeCompleteAttempt(deps)();
  assert.ok(markdown.includes('cap-filtro-001'));
  assert.ok(filename.endsWith('.md'));
});
