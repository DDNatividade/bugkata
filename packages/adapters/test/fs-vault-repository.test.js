import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { makeFsVaultRepository } from '../src/fs-vault-repository.js';
import { exerciseRepositoryContract } from './contract/exercise-repository-contract.js';

const VALID = {
  id: 'cap-filtro-001', stack: 'cap', category: 'consulta_filtro_odata',
  difficulty: 2, timeboxMinutes: 25,
  base: { repo: 'https://github.com/capire/bookshop', ref: 'abcdef1' },
  ticket: 'El listado de libros de un autor muestra libros de otros autores.',
  hints: ['Mira la consulta.', 'Revisa el where.', 'El parámetro no se aplica.'],
  targetTest: 'filtra por autor'
};

async function makeTmpVault(exercise = VALID, patch = 'diff --git a/b\n') {
  const vaultPath = await mkdtemp(join(tmpdir(), 'bk-vault-'));
  const dir = join(vaultPath, 'exercises', exercise.id);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'exercise.json'), JSON.stringify(exercise), 'utf8');
  await writeFile(join(dir, 'bug.patch'), patch, 'utf8');
  return vaultPath;
}

exerciseRepositoryContract('FsVaultRepository (FS)', async () => {
  const vaultPath = await makeTmpVault();
  const repo = makeFsVaultRepository({ vaultPath });
  const cleanup = () => rm(vaultPath, { recursive: true, force: true });
  return { repo, cleanup };
});

exerciseRepositoryContract('InMemoryExerciseRepo (doble de puerto)', async () => {
  const exercises = [VALID];
  const patches = { 'cap-filtro-001': 'diff --git a/b\n' };
  const repo = {
    async list() { return [...exercises]; },
    async get(id) {
      const ex = exercises.find((e) => e.id === id);
      if (!ex) throw new Error(`Ejercicio no encontrado: ${id}`);
      return ex;
    },
    async bugPatch(id) {
      if (!(id in patches)) throw new Error(`Parche no encontrado: ${id}`);
      return patches[id];
    }
  };
  return { repo };
});

describe('FsVaultRepository — casos específicos', () => {
  let vaultPath;
  before(async () => { vaultPath = await makeTmpVault(); });
  after(async () => { await rm(vaultPath, { recursive: true, force: true }); });

  it('lanza error legible con el campo culpable si exercise.json es inválido', async () => {
    const invalid = { ...VALID, difficulty: 10, ticket: 'corto' };
    const dir = join(vaultPath, 'exercises', 'ej-invalido');
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, 'exercise.json'), JSON.stringify(invalid), 'utf8');
    const repo = makeFsVaultRepository({ vaultPath });
    await assert.rejects(repo.get('ej-invalido'), /difficulty|ticket/i);
  });

  it('resuelve base.repo relativa al directorio de la bóveda', async () => {
    const relExercise = { ...VALID, base: { ...VALID.base, repo: '../bases/dummy' } };
    const tmpVault = await makeTmpVault(relExercise);
    const repo = makeFsVaultRepository({ vaultPath: tmpVault });
    const ex = await repo.get(relExercise.id);
    assert.ok(ex.base.repo.startsWith('file://'), 'la ruta debe convertirse a URL file://');
    assert.ok(ex.base.repo.includes('bases/dummy'));
    await rm(tmpVault, { recursive: true, force: true });
  });

  it('lanza si BUGKATA_VAULT no está definida y no se pasa vaultPath', () => {
    const original = process.env['BUGKATA_VAULT'];
    delete process.env['BUGKATA_VAULT'];
    assert.throws(() => makeFsVaultRepository(), /bóveda/i);
    process.env['BUGKATA_VAULT'] = original ?? '';
  });
});
