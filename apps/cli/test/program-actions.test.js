import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildProgram } from '../src/program.js';

/** Captura console.log durante la ejecución de fn. */
async function captureLog(fn) {
  const lines = [];
  const orig = console.log;
  console.log = (...args) => { lines.push(args.join(' ')); };
  try { await fn(); } finally { console.log = orig; }
  return lines;
}

function mkProgram(deps) {
  return buildProgram(deps).exitOverride();
}

test('list imprime los ejercicios disponibles', async () => {
  const p = mkProgram({
    listExercises: async () => [
      { id: 'ej-001', difficulty: 1, category: 'consulta', timeboxMinutes: 20 }
    ]
  });
  const lines = await captureLog(() => p.parseAsync(['node', 'bugkata', 'list']));
  assert.ok(lines.some((l) => l.includes('ej-001')));
});

test('list con bóveda vacía avisa al usuario', async () => {
  const p = mkProgram({ listExercises: async () => [] });
  const lines = await captureLog(() => p.parseAsync(['node', 'bugkata', 'list']));
  assert.ok(lines.some((l) => l.includes('No hay')));
});

test('start imprime el ticket y el workdir', async () => {
  const p = mkProgram({
    startExercise: async () => ({ ticket: 'El bug está aquí.', timeboxMinutes: 25, workdir: '/tmp/ws' })
  });
  const lines = await captureLog(() => p.parseAsync(['node', 'bugkata', 'start', 'ej-001']));
  assert.ok(lines.some((l) => l.includes('/tmp/ws')));
  assert.ok(lines.some((l) => l.includes('El bug')));
});

test('hint imprime la pista', async () => {
  const p = mkProgram({ requestHint: async () => ({ hint: 'Mira el where.', hintsLeft: 2 }) });
  const lines = await captureLog(() => p.parseAsync(['node', 'bugkata', 'hint']));
  assert.ok(lines.some((l) => l.includes('Mira el where')));
});

test('check imprime éxito cuando los tests pasan', async () => {
  const p = mkProgram({
    checkAttempt: async () => ({ passed: true, result: { version: 2, status: 'pass', tests: [] } })
  });
  const lines = await captureLog(() => p.parseAsync(['node', 'bugkata', 'check']));
  assert.ok(lines.some((l) => l.includes('✓')));
});

test('check lista los tests fallidos', async () => {
  const failResult = {
    version: 2, status: 'fail',
    tests: [{ name: 'filtra autor', status: 'fail', message: 'Expected 1' }]
  };
  const p = mkProgram({ checkAttempt: async () => ({ passed: false, result: failResult }) });
  const lines = await captureLog(() => p.parseAsync(['node', 'bugkata', 'check']));
  assert.ok(lines.some((l) => l.includes('filtra autor')));
});

test('give-up imprime confirmación', async () => {
  const p = mkProgram({ giveUp: async () => ({ exerciseId: 'ej-001' }) });
  const lines = await captureLog(() => p.parseAsync(['node', 'bugkata', 'give-up']));
  assert.ok(lines.some((l) => l.includes('ej-001')));
});

test('done escribe el fichero y muestra la ruta', async () => {
  let written = '';
  const p = mkProgram({
    completeAttempt: async () => ({ markdown: '# PM', filename: 'pm.md' }),
    _write: async (file, content) => { written = `${file}:${content}`; }
  });
  const lines = await captureLog(() => p.parseAsync(['node', 'bugkata', 'done']));
  assert.ok(lines.some((l) => l.includes('pm.md')));
  assert.equal(written, 'pm.md:# PM');
});

test('stats imprime el resumen', async () => {
  const p = mkProgram({
    stats: async () => ({ total: 5, solved: 3, givenUp: 1, inProgress: 1, hintsTotal: 7, checksTotal: 10 })
  });
  const lines = await captureLog(() => p.parseAsync(['node', 'bugkata', 'stats']));
  assert.ok(lines.some((l) => l.includes('5')));
});
