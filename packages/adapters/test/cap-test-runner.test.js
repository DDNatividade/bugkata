import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCapTestRunner } from '../src/cap-test-runner.js';

/** @param {number} passCount @param {number} failCount */
function jestJson(passCount, failCount) {
  const passing = Array.from({ length: passCount }, (_, i) => ({
    fullName: `test pasa ${i + 1}`,
    status: 'passed',
    failureMessages: []
  }));
  const failing = Array.from({ length: failCount }, (_, i) => ({
    fullName: `test falla ${i + 1}`,
    status: 'failed',
    failureMessages: ['Expected 1 to equal 2']
  }));
  return JSON.stringify({
    testResults: [{ testFilePath: '/workdir/test/main.test.js', testResults: [...passing, ...failing] }]
  });
}

/** @param {string} stdout @param {number} [exitCode] */
function fakeExec(stdout, exitCode = 0) {
  const err = exitCode !== 0 ? Object.assign(new Error('jest'), { code: exitCode }) : null;
  return (...args) => { /** @type {any} */ (args[3])(err, stdout, ''); };
}

test('devuelve status pass cuando todos los tests pasan', async () => {
  const runner = makeCapTestRunner({ exec: fakeExec(jestJson(2, 0)) });
  const result = await runner.run('/workdir');
  assert.equal(result.status, 'pass');
  assert.equal(result.tests.length, 2);
  assert.ok(result.tests.every((t) => t.status === 'pass'));
});

test('devuelve status fail si algún test falla e incluye el mensaje', async () => {
  const runner = makeCapTestRunner({ exec: fakeExec(jestJson(1, 1), 1) });
  const result = await runner.run('/workdir');
  assert.equal(result.status, 'fail');
  const failing = result.tests.filter((t) => t.status === 'fail');
  assert.equal(failing.length, 1);
  assert.ok(failing[0].message);
});

test('devuelve status error si jest no puede arrancar', async () => {
  const enoent = new Error('ENOENT');
  const runner = makeCapTestRunner({ exec: (...args) => { /** @type {any} */ (args[3])(enoent, '', ''); } });
  const result = await runner.run('/workdir');
  assert.equal(result.status, 'error');
});

test('devuelve status error si la salida no es JSON válido', async () => {
  const runner = makeCapTestRunner({ exec: fakeExec('no es json', 1) });
  const result = await runner.run('/workdir');
  assert.equal(result.status, 'error');
});
