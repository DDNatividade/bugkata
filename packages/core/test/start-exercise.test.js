import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeStartExercise } from '../src/use-cases/start-exercise.js';
import { validExercise } from './fixtures.js';

function fakes(current) {
  const saved = [];
  return {
    saved,
    deps: {
      repo: { list: async () => [], get: async () => validExercise(), bugPatch: async () => 'PATCH' },
      workspace: { materialize: async (_e, patch) => `/tmp/ws-${patch.length}` },
      log: { save: async (a) => { saved.push(a); }, current: async () => current },
      clock: { now: () => new Date('2026-12-16T10:00:00Z') }
    }
  };
}

test('monta la carpeta, guarda el intento y devuelve solo el ticket', async () => {
  const { deps, saved } = fakes(undefined);
  const out = await makeStartExercise(deps)('cap-filtro-001');
  assert.equal(out.workdir, '/tmp/ws-5');
  assert.equal(saved.length, 1);
  assert.equal(JSON.stringify(out).includes('PATCH'), false, 'nunca expone el parche');
});
test('no deja abrir dos intentos a la vez', async () => {
  const { deps } = fakes({ exerciseId: 'otro', status: 'in_progress' });
  await assert.rejects(makeStartExercise(deps)('cap-filtro-001'), /intento abierto/);
});
