import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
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
    return parseExercise(JSON.parse(text));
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
