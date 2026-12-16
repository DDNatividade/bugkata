import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';

/**
 * Contrato del puerto ExerciseRepository.
 * Se ejecuta contra la implementación real (FsVaultRepository) y contra el doble.
 *
 * La factory debe devolver un objeto con:
 *   - repo: ExerciseRepository precargado con el ejercicio 'cap-filtro-001'
 *   - cleanup?: () => Promise<void>
 *
 * @param {string} label
 * @param {() => Promise<{ repo: object, cleanup?: () => Promise<void> }>} factory
 */
export function exerciseRepositoryContract(label, factory) {
  describe(label, () => {
    /** @type {{ repo: any, cleanup?: () => Promise<void> }} */
    let ctx;
    before(async () => { ctx = await factory(); });
    after(async () => { await ctx.cleanup?.(); });

    it('list() devuelve array con al menos un ejercicio', async () => {
      const list = await ctx.repo.list();
      assert.ok(Array.isArray(list));
      assert.ok(list.length > 0, 'debe haber al menos un ejercicio');
    });

    it('get(id) devuelve el ejercicio correcto', async () => {
      const ex = await ctx.repo.get('cap-filtro-001');
      assert.equal(ex.id, 'cap-filtro-001');
      assert.equal(ex.stack, 'cap');
    });

    it('bugPatch(id) devuelve el contenido del parche como string no vacío', async () => {
      const patch = await ctx.repo.bugPatch('cap-filtro-001');
      assert.equal(typeof patch, 'string');
      assert.ok(patch.length > 0);
    });

    it('get(id) lanza si el id no existe', async () => {
      await assert.rejects(ctx.repo.get('no-existe'), /no encontrado|not found/i);
    });
  });
}
