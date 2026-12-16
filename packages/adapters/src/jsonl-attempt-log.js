import { readFile, appendFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { homedir } from 'node:os';

const DEFAULT_LOG = join(homedir(), '.bugkata', 'attempts.jsonl');

/**
 * @param {{ logPath?: string }} [opts]
 * @returns {import('@bugkata/core/src/ports/index.js').AttemptLog}
 */
export function makeJsonlAttemptLog(opts) {
  const logPath = opts?.logPath ?? DEFAULT_LOG;

  /** @param {import('@bugkata/core').Attempt} attempt */
  async function save(attempt) {
    await mkdir(dirname(logPath), { recursive: true });
    await appendFile(logPath, JSON.stringify(attempt) + '\n', 'utf8');
  }

  async function current() {
    const text = await readFile(logPath, 'utf8').catch(() => null);
    if (text === null) return undefined;
    const lines = text.trim().split('\n').filter(Boolean);
    for (let i = lines.length - 1; i >= 0; i--) {
      const parsed = JSON.parse(lines[i]);
      if (parsed.status === 'in_progress') return parsed;
    }
    return undefined;
  }

  return { save, current };
}
