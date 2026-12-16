import { rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { execFile as nodeExecFile } from 'node:child_process';

const DEFAULT_CACHE = join(homedir(), '.bugkata', 'repos');
const GIT_ID = ['-c', 'user.email=bugkata@local', '-c', 'user.name=bugkata'];

/** @param {{ workBase?: string, cacheDir?: string }} [opts] */
export function makeGitWorkspace(opts) {
  const workBase = opts?.workBase ?? '.work';
  const cacheDir = opts?.cacheDir ?? DEFAULT_CACHE;

  /**
   * @param {import('@bugkata/core').Exercise} exercise
   * @param {string} patch
   */
  async function materialize(exercise, patch) {
    const { id, base: { repo, ref } } = exercise;
    const cacheRepo = join(cacheDir, cacheKey(repo));
    await ensureClone(cacheRepo, repo);
    const workdir = join(workBase, id);
    await prepareWorkdir({ workdir, cacheRepo, ref, patch });
    return workdir;
  }

  /** @param {string} id */
  function workdirFor(id) {
    return join(workBase, id);
  }

  return { materialize, workdirFor };
}

/** @param {string[]} args @param {string | undefined} cwd */
async function git(args, cwd) {
  return new Promise((resolve, reject) => {
    nodeExecFile('git', args, { cwd, encoding: 'utf8', maxBuffer: 10_000_000 },
      (err, stdout, stderr) => {
        if (err) {
          reject(new Error(`git ${args[0]} falló: ${stderr.trim()}`));
          return;
        }
        resolve(stdout.trim());
      });
  });
}

/** @param {string} dest @param {string} url */
async function ensureClone(dest, url) {
  const isRepo = await git(['-C', dest, 'rev-parse', '--git-dir'], undefined)
    .then(() => true, () => false);
  if (!isRepo) {
    await rm(dest, { recursive: true, force: true });
    await git(['clone', '--bare', url, dest], undefined);
  }
}

/**
 * @param {{ workdir: string, cacheRepo: string, ref: string, patch: string }} ctx
 */
async function prepareWorkdir({ workdir, cacheRepo, ref, patch }) {
  await rm(workdir, { recursive: true, force: true });
  await git(['clone', '--local', cacheRepo, workdir], undefined);
  await git(['-C', workdir, 'checkout', '--detach', ref], undefined);
  const patchPath = join(workdir, '.bugkata.patch');
  await writeFile(patchPath, patch, 'utf8');
  await git(['-C', workdir, 'apply', patchPath], undefined);
  await rm(patchPath, { force: true });
  await rm(join(workdir, '.git'), { recursive: true, force: true });
  await git(['init', workdir], undefined);
  await git(['-C', workdir, 'add', '-A'], undefined);
  await git(['-C', workdir, ...GIT_ID, 'commit', '-m', 'inicio'], undefined);
}

/** @param {string} url @returns {string} */
function cacheKey(url) {
  return url.replace(/[^a-zA-Z0-9]/g, '_').slice(-80);
}
