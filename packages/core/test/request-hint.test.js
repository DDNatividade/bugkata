import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRequestHint } from '../src/use-cases/request-hint.js';
import { validExercise } from './fixtures.js';
import { newAttempt } from '../src/domain/attempt.js';

function fakes(overrides = {}) {
  const ex = validExercise();
  const attempt = { ...newAttempt(ex.id, new Date()), ...overrides };
  const saved = [];
  return {
    saved,
    deps: {
      repo: { get: async () => ex },
      log: { current: async () => attempt, save: async (a) => { saved.push(a); } }
    },
    ex
  };
}

test('devuelve la primera pista y el número de pistas restantes', async () => {
  const { deps, ex } = fakes();
  const result = await makeRequestHint(deps)();
  assert.equal(result.hint, ex.hints[0]);
  assert.equal(result.hintsLeft, 2);
});

test('devuelve la segunda pista si ya usó una', async () => {
  const { deps, ex } = fakes({ hintsUsed: 1 });
  const result = await makeRequestHint(deps)();
  assert.equal(result.hint, ex.hints[1]);
  assert.equal(result.hintsLeft, 1);
});

test('guarda el intento actualizado con la pista consumida', async () => {
  const { deps, saved } = fakes();
  await makeRequestHint(deps)();
  assert.equal(saved[0].hintsUsed, 1);
});

test('lanza error si no hay intento abierto', async () => {
  const deps = {
    repo: { get: async () => validExercise() },
    log: { current: async () => undefined, save: async () => {} }
  };
  await assert.rejects(makeRequestHint(deps)(), /intento/i);
});

test('lanza error si se agotaron las pistas', async () => {
  const { deps } = fakes({ hintsUsed: 3 });
  await assert.rejects(makeRequestHint(deps)(), /pistas/i);
});
