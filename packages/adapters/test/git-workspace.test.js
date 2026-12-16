import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFile as nodeExecFile } from 'node:child_process';
import { promisify } from 'node:util';
import { makeGitWorkspace } from '../src/git-workspace.js';
import { workspaceContract } from './contract/workspace-contract.js';

const runFile = promisify(nodeExecFile);

/** Crea un repo git local con un fichero y devuelve { dir, ref, patch, badPatch }. */
async function makeFixtureRepo() {
  const dir = await mkdtemp(join(tmpdir(), 'bk-orig-'));
  await writeFile(join(dir, 'app.js'), 'export const X = 1;\n', 'utf8');
  const GIT_ID = ['-c', 'user.email=t@t.com', '-c', 'user.name=t'];
  await runFile('git', ['init', dir]);
  await runFile('git', ['-C', dir, ...GIT_ID, 'add', '.']);
  await runFile('git', ['-C', dir, ...GIT_ID, 'commit', '-m', 'base']);
  const { stdout: ref } = await runFile('git', ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8' });
  // parche válido: cambia X = 1 por X = 2
  await writeFile(join(dir, 'app.js'), 'export const X = 2; // bug\n', 'utf8');
  const { stdout: patch } = await runFile('git', ['-C', dir, 'diff'], { encoding: 'utf8' });
  await writeFile(join(dir, 'app.js'), 'export const X = 1;\n', 'utf8');
  await runFile('git', ['-C', dir, ...GIT_ID, 'checkout', 'app.js']);
  const badPatch = '--- a/no-existe.js\n+++ b/no-existe.js\n@@ -1 +1 @@\n-x\n+y\n';
  return { dir, ref: ref.trim(), patch, badPatch };
}

/** Crea el contexto completo para los tests: fixture + workspace con dirs temporales. */
async function makeCtx() {
  const fixture = await makeFixtureRepo();
  const cacheDir = await mkdtemp(join(tmpdir(), 'bk-cache-'));
  const workBase = await mkdtemp(join(tmpdir(), 'bk-work-'));
  const exercise = {
    id: 'cap-filtro-001', stack: 'cap', category: 'consulta_filtro_odata',
    difficulty: 2, timeboxMinutes: 25,
    base: { repo: `file://${fixture.dir}`, ref: fixture.ref },
    ticket: 'El listado de libros de un autor muestra libros de otros autores.',
    hints: ['Mira la consulta.', 'Revisa el where.', 'El parámetro no se aplica.'],
    targetTest: 'filtra por autor'
  };
  const workspace = makeGitWorkspace({ workBase, cacheDir });
  const cleanup = () => Promise.all([
    rm(fixture.dir, { recursive: true, force: true }),
    rm(cacheDir, { recursive: true, force: true }),
    rm(workBase, { recursive: true, force: true })
  ]);
  return { workspace, exercise, patch: fixture.patch, badPatch: fixture.badPatch, cleanup };
}

workspaceContract('GitWorkspace (FS)', async () => {
  const { workspace, exercise, patch, cleanup } = await makeCtx();
  return { workspace, exercise, patch, cleanup };
});

workspaceContract('InMemoryWorkspace (doble de puerto)', async () => ({
  workspace: {
    materialize: async (ex) => `/tmp/fake-${ex.id}`,
    workdirFor: (id) => `/tmp/fake-${id}`
  },
  exercise: { id: 'ej-001' },
  patch: 'dummy'
}));

describe('GitWorkspace — criterios del plan', () => {
  let ctx;
  before(async () => { ctx = await makeCtx(); });
  after(async () => { await ctx.cleanup(); });

  it('materialize() produce exactamente 1 commit en el workdir', async () => {
    const workdir = await ctx.workspace.materialize(ctx.exercise, ctx.patch);
    const { stdout } = await runFile('git', ['-C', workdir, 'log', '--oneline'], { encoding: 'utf8' });
    assert.equal(stdout.trim().split('\n').length, 1);
  });

  it('git diff está vacío tras materialize()', async () => {
    const workdir = await ctx.workspace.materialize(ctx.exercise, ctx.patch);
    const { stdout } = await runFile('git', ['-C', workdir, 'diff'], { encoding: 'utf8' });
    assert.equal(stdout.trim(), '');
  });

  it('el parche se aplicó: app.js contiene el bug', async () => {
    const { readFile } = await import('node:fs/promises');
    const workdir = await ctx.workspace.materialize(ctx.exercise, ctx.patch);
    const content = await readFile(join(workdir, 'app.js'), 'utf8');
    assert.ok(content.includes('X = 2'), 'el parche debe haber cambiado X a 2');
  });

  it('una segunda llamada reutiliza la caché (no vuelve a clonar)', async () => {
    const wd1 = await ctx.workspace.materialize(ctx.exercise, ctx.patch);
    const wd2 = await ctx.workspace.materialize(ctx.exercise, ctx.patch);
    assert.equal(wd1, wd2);
  });

  it('si el parche no aplica lanza un error claro', async () => {
    await assert.rejects(
      ctx.workspace.materialize(ctx.exercise, ctx.badPatch),
      /falló|apply|patch/i
    );
  });
});
