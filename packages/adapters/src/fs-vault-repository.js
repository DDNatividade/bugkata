import { readFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseExercise } from '@bugkata/core';

/** @param {{ vaultPath?: string }} [opts] */
export function makeFsVaultRepository(opts) {
  const raw = opts?.vaultPath ?? process.env['BUGKATA_VAULT'];
  if (!raw) throw new Error('Ruta de bóveda no configurada (BUGKATA_VAULT).');
  return buildRepo(raw);
}

/** @param {string} vaultPath */
function buildRepo(vaultPath) {
  /** @param {string} id */
  async function get(id) {
    const filePath = join(vaultPath, 'exercises', id, 'exercise.json');
    const text = await readFile(filePath, 'utf8').catch(() => {
      throw new Error(`Ejercicio no encontrado: ${id}`);
    });
    const json = JSON.parse(text);
    if (typeof json?.base?.repo === 'string' && json.base.repo.startsWith('.')) {
      json.base = { ...json.base, repo: pathToFileURL(resolve(vaultPath, json.base.repo)).href };
    }
    return parseExercise(json);
  }

  async function list() {
    const names = await readdir(join(vaultPath, 'exercises'));
    return Promise.all(names.map(get));
  }

  /** @param {string} id */
  async function bugPatch(id) {
    return readFile(join(vaultPath, 'exercises', id, 'bug.patch'), 'utf8');
  }

  return { get, list, bugPatch };
}
