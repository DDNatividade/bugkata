import { execFile as nodeExecFile } from 'node:child_process';

const TIMEOUT_MS = 60_000;

/**
 * @typedef {(bin: string, args: string[], opts: object,
 *   cb: (err: Error | null, stdout: string, stderr: string) => void) => void} ExecFn
 * @typedef {{ fullName: string, status: string, failureMessages: string[] }} JestCase
 * @typedef {{ testResults: JestCase[] }} JestSuite
 * @typedef {{ testResults: JestSuite[] }} JestOutput
 */

/** @param {{ exec?: ExecFn }} [opts] */
export function makeCapTestRunner(opts) {
  const exec = opts?.exec ?? nodeExecFile;

  /** @param {string} workdir @returns {Promise<import('@bugkata/core').TestResult>} */
  async function run(workdir) {
    try {
      const stdout = await spawnJest(exec, workdir);
      return parseJestOutput(stdout);
    } catch {
      return { version: 2, status: 'error', message: 'No se pudo ejecutar jest.', tests: [] };
    }
  }

  return { run };
}

/**
 * @param {ExecFn} exec
 * @param {string} workdir
 * @returns {Promise<string>}
 */
function spawnJest(exec, workdir) {
  return new Promise((resolve, reject) => {
    exec(
      'node_modules/.bin/jest',
      ['--json', '--forceExit'],
      { cwd: workdir, timeout: TIMEOUT_MS },
      (err, stdout) => {
        if (err && !stdout) { reject(err); return; }
        resolve(stdout ?? '');
      }
    );
  });
}

/** @param {string} raw @returns {import('@bugkata/core').TestResult} */
function parseJestOutput(raw) {
  try {
    const json = /** @type {JestOutput} */ (JSON.parse(raw));
    const tests = json.testResults.flatMap((suite) =>
      suite.testResults.map((t) => ({
        name: t.fullName,
        status: /** @type {'pass'|'fail'} */ (t.status === 'passed' ? 'pass' : 'fail'),
        ...(t.failureMessages.length > 0 ? { message: t.failureMessages[0] } : {})
      }))
    );
    const status = /** @type {'pass'|'fail'} */ (tests.every((t) => t.status === 'pass') ? 'pass' : 'fail');
    return { version: 2, status, tests };
  } catch {
    return { version: 2, status: 'error', message: 'Error al interpretar la salida de jest.', tests: [] };
  }
}
