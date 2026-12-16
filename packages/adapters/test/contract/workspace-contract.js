import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

/**
 * Contrato mínimo del puerto Workspace: materialize devuelve una ruta string.
 * Los criterios del plan (1 commit, diff vacío, error de parche) se verifican
 * en git-workspace.test.js porque requieren git real.
 *
 * La factory devuelve { workspace, exercise, patch, cleanup? }.
 * Así el contrato no fija ninguna URL de red.
 *
 * @param {string} label
 * @param {() => Promise<{ workspace: object, exercise: object, patch: string, cleanup?: () => Promise<void> }>} factory
 */
export function workspaceContract(label, factory) {
  describe(label, () => {
    it('materialize() devuelve una ruta como string no vacía', async () => {
      const ctx = await factory();
      const result = await ctx.workspace.materialize(ctx.exercise, ctx.patch);
      assert.equal(typeof result, 'string');
      assert.ok(result.length > 0);
      await ctx.cleanup?.();
    });

    it('workdirFor(id) devuelve una cadena no vacía', async () => {
      const ctx = await factory();
      const result = ctx.workspace.workdirFor('ej-001');
      assert.equal(typeof result, 'string');
      assert.ok(result.length > 0);
      await ctx.cleanup?.();
    });
  });
}
