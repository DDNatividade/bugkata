import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { makeJsonlAttemptLog } from '../src/jsonl-attempt-log.js';
import { attemptLogContract } from './contract/attempt-log-contract.js';

attemptLogContract('JsonlAttemptLog (FS)', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'bk-log-'));
  const logPath = join(dir, 'attempts.jsonl');
  const log = makeJsonlAttemptLog({ logPath });
  const cleanup = () => rm(dir, { recursive: true, force: true });
  return { log, cleanup };
});

attemptLogContract('InMemoryAttemptLog (doble de puerto)', async () => {
  const attempts = /** @type {any[]} */ ([]);
  const log = {
    async save(attempt) { attempts.push({ ...attempt }); },
    async current() {
      for (let i = attempts.length - 1; i >= 0; i--) {
        if (attempts[i].status === 'in_progress') return attempts[i];
      }
      return undefined;
    },
    async list() { return [...attempts]; }
  };
  return { log };
});
