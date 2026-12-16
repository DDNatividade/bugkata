import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildProgram } from '../src/program.js';

test('expone los 7 comandos del MVP', () => {
  const names = buildProgram().commands.map((c) => c.name()).sort();
  assert.deepEqual(names, ['check', 'done', 'give-up', 'hint', 'list', 'start', 'stats']);
});
test('un comando no implementado falla de forma explícita', async () => {
  const p = buildProgram().exitOverride();
  await assert.rejects(p.parseAsync(['node', 'bugkata', 'list']), /aún no está implementado/);
});
