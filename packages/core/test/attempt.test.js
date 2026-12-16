import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newAttempt, useHint, recordCheck, giveUp, MAX_HINTS } from '../src/domain/attempt.js';

const now = new Date('2026-12-16T10:00:00Z');

test('un intento nuevo empieza sin pistas ni comprobaciones', () => {
  const a = newAttempt('x', now);
  assert.deepEqual([a.hintsUsed, a.checks, a.status], [0, 0, 'in_progress']);
});
test('no se pueden pedir más de 3 pistas', () => {
  let a = newAttempt('x', now);
  for (let i = 0; i < MAX_HINTS; i++) a = useHint(a);
  assert.throws(() => useHint(a), /No quedan pistas/);
});
test('una comprobación fallida suma intento pero no cierra', () => {
  const a = recordCheck(newAttempt('x', now), false, now);
  assert.deepEqual([a.checks, a.status], [1, 'in_progress']);
});
test('una comprobación correcta cierra como resuelto', () => {
  assert.equal(recordCheck(newAttempt('x', now), true, now).status, 'solved');
});
test('rendirse cierra el intento y no admite más acciones', () => {
  const a = giveUp(newAttempt('x', now), now);
  assert.equal(a.status, 'given_up');
  assert.throws(() => useHint(a), /cerrado/);
});
