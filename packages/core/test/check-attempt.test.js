import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCheckAttempt } from '../src/use-cases/check-attempt.js';
import { validExercise } from './fixtures.js';
import { newAttempt } from '../src/domain/attempt.js';

/** @param {boolean} pass */
function fakeResult(pass) {
  return {
    version: /** @type {const} */ (2),
    status: /** @type {const} */ (pass ? 'pass' : 'fail'),
    tests: [{ name: 'filtra por autor', status: /** @type {const} */ (pass ? 'pass' : 'fail') }]
  };
}

function fakes(pass = false) {
  const ex = validExercise();
  const attempt = newAttempt(ex.id, new Date());
  const saved = [];
  return {
    saved,
    deps: {
      repo: { get: async () => ex, bugPatch: async () => 'PATCH' },
      workspace: { workdirFor: (id) => `/tmp/ws-${id}` },
      log: { current: async () => attempt, save: async (a) => { saved.push(a); } },
      runner: { run: async () => fakeResult(pass) },
      clock: { now: () => new Date('2026-12-16T12:00:00Z') }
    }
  };
}

test('devuelve el resultado del runner y el flag passed', async () => {
  const { deps } = fakes(false);
  const out = await makeCheckAttempt(deps)();
  assert.equal(out.passed, false);
  assert.equal(out.result.status, 'fail');
});

test('cuando los tests pasan el intento se marca como solved', async () => {
  const { deps, saved } = fakes(true);
  await makeCheckAttempt(deps)();
  assert.equal(saved[0].status, 'solved');
});

test('cuando los tests fallan el intento sigue in_progress', async () => {
  const { deps, saved } = fakes(false);
  await makeCheckAttempt(deps)();
  assert.equal(saved[0].status, 'in_progress');
});

test('incrementa el contador de checks en el intento', async () => {
  const { deps, saved } = fakes(false);
  await makeCheckAttempt(deps)();
  assert.equal(saved[0].checks, 1);
});

test('lanza error si no hay intento abierto', async () => {
  const ex = validExercise();
  const deps = {
    repo: { get: async () => ex, bugPatch: async () => 'PATCH' },
    workspace: { workdirFor: (id) => `/tmp/ws-${id}` },
    log: { current: async () => undefined, save: async () => {} },
    runner: { run: async () => fakeResult(false) },
    clock: { now: () => new Date() }
  };
  await assert.rejects(makeCheckAttempt(deps)(), /intento/i);
});
