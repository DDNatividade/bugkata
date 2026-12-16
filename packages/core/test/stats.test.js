import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeStats } from '../src/use-cases/stats.js';
import { newAttempt, recordCheck, giveUp } from '../src/domain/attempt.js';

function mkAttempts() {
  const now = new Date();
  const a1 = recordCheck({ ...newAttempt('ej-001', now), checks: 0, hintsUsed: 1 }, true, now);
  const a2 = giveUp({ ...newAttempt('ej-002', now), hintsUsed: 2 }, now);
  const a3 = newAttempt('ej-003', now);
  return [a1, a2, a3];
}

test('computa el resumen correctamente', async () => {
  const deps = { log: { list: async () => mkAttempts() } };
  const out = await makeStats(deps)();
  assert.equal(out.total, 3);
  assert.equal(out.solved, 1);
  assert.equal(out.givenUp, 1);
  assert.equal(out.inProgress, 1);
  assert.equal(out.hintsTotal, 3);
  assert.equal(out.checksTotal, 1);
});

test('devuelve ceros si no hay intentos', async () => {
  const deps = { log: { list: async () => [] } };
  const out = await makeStats(deps)();
  assert.equal(out.total, 0);
  assert.equal(out.solved, 0);
  assert.equal(out.givenUp, 0);
  assert.equal(out.inProgress, 0);
});
