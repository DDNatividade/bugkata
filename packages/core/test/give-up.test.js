import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGiveUp } from '../src/use-cases/give-up.js';
import { newAttempt } from '../src/domain/attempt.js';

function fakes(attempt) {
  const saved = [];
  return {
    saved,
    deps: {
      log: { current: async () => attempt, save: async (a) => { saved.push(a); } },
      clock: { now: () => new Date('2026-12-16T13:00:00Z') }
    }
  };
}

test('marca el intento como given_up y registra finishedAt', async () => {
  const attempt = newAttempt('cap-filtro-001', new Date());
  const { deps, saved } = fakes(attempt);
  await makeGiveUp(deps)();
  assert.equal(saved[0].status, 'given_up');
  assert.ok(saved[0].finishedAt);
});

test('devuelve el id del ejercicio cerrado', async () => {
  const attempt = newAttempt('cap-filtro-001', new Date());
  const { deps } = fakes(attempt);
  const result = await makeGiveUp(deps)();
  assert.equal(result.exerciseId, 'cap-filtro-001');
});

test('lanza error si no hay intento abierto', async () => {
  const { deps } = fakes(undefined);
  await assert.rejects(makeGiveUp(deps)(), /intento/i);
});
