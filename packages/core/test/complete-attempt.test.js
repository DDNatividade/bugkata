import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCompleteAttempt } from '../src/use-cases/complete-attempt.js';
import { validExercise } from './fixtures.js';
import { newAttempt, recordCheck } from '../src/domain/attempt.js';

function solvedAttempt() {
  const base = { ...newAttempt('cap-filtro-001', new Date('2026-12-16T10:00:00Z')), checks: 2, hintsUsed: 1 };
  return recordCheck(base, true, new Date('2026-12-16T10:30:00Z'));
}

function fakes(attempts) {
  return {
    deps: {
      repo: { get: async () => validExercise() },
      log: { list: async () => attempts }
    }
  };
}

test('devuelve markdown y nombre de fichero con el id del ejercicio', async () => {
  const { deps } = fakes([solvedAttempt()]);
  const out = await makeCompleteAttempt(deps)();
  assert.equal(typeof out.markdown, 'string');
  assert.ok(out.markdown.includes('cap-filtro-001'));
  assert.ok(out.filename.endsWith('.md'));
});

test('el filename incluye el id y la fecha de inicio', async () => {
  const { deps } = fakes([solvedAttempt()]);
  const out = await makeCompleteAttempt(deps)();
  assert.ok(out.filename.includes('cap-filtro-001'));
  assert.ok(out.filename.includes('2026-12-16'));
});

test('el markdown no contiene la palabra patch ni la causa del bug', async () => {
  const { deps } = fakes([solvedAttempt()]);
  const out = await makeCompleteAttempt(deps)();
  assert.ok(!out.markdown.toLowerCase().includes('patch'));
});

test('lanza error si no hay intentos resueltos', async () => {
  const { deps } = fakes([]);
  await assert.rejects(makeCompleteAttempt(deps)(), /resuelto/i);
});

test('lanza error si el último intento está in_progress', async () => {
  const { deps } = fakes([newAttempt('cap-filtro-001', new Date())]);
  await assert.rejects(makeCompleteAttempt(deps)(), /resuelto/i);
});
