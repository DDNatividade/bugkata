import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeSystemClock } from '../src/system-clock.js';

test('now() devuelve un objeto Date', () => {
  const clock = makeSystemClock();
  assert.ok(clock.now() instanceof Date);
});

test('now() es reciente (menos de 5 segundos de diferencia)', () => {
  const before = Date.now();
  const clock = makeSystemClock();
  const after = Date.now();
  const t = clock.now().getTime();
  assert.ok(t >= before && t <= after + 5000);
});
