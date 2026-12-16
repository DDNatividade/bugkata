/**
 * Formato inspirado en la interfaz de test runners de Exercism (v2).
 * @typedef {'pass' | 'fail' | 'error'} Status
 * @typedef {{ name: string, status: Status, message?: string }} TestCase
 * @typedef {{ version: 2, status: Status, message?: string, tests: TestCase[] }} TestResult
 */

/** @param {TestCase[]} tests @returns {TestResult} */
export function summarize(tests) {
  if (tests.length === 0) return { version: 2, status: 'error', message: 'No se ejecutó ningún test.', tests };
  const status = tests.every((t) => t.status === 'pass') ? 'pass' : 'fail';
  return { version: 2, status, tests };
}

/** @param {TestResult} result @param {string} targetTest */
export function targetPassed(result, targetTest) {
  const target = result.tests.find((t) => t.name === targetTest);
  return result.status === 'pass' && target?.status === 'pass';
}
