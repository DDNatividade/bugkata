import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { newAttempt } from '@bugkata/core';

/**
 * Contrato del puerto AttemptLog.
 * Se ejecuta contra JsonlAttemptLog y contra el doble en memoria.
 *
 * La factory debe devolver un objeto con:
 *   - log: AttemptLog vacío (sin intentos previos)
 *   - cleanup?: () => Promise<void>
 *
 * @param {string} label
 * @param {() => Promise<{ log: object, cleanup?: () => Promise<void> }>} factory
 */
export function attemptLogContract(label, factory) {
  describe(label, () => {
    /** @type {{ log: any, cleanup?: () => Promise<void> }} */
    let ctx;
    beforeEach(async () => { ctx = await factory(); });
    afterEach(async () => { await ctx.cleanup?.(); });

    it('current() devuelve undefined si no hay intentos', async () => {
      const result = await ctx.log.current();
      assert.equal(result, undefined);
    });

    it('save() persiste el intento y current() lo devuelve', async () => {
      const attempt = newAttempt('cap-filtro-001', new Date('2026-01-01T10:00:00Z'));
      await ctx.log.save(attempt);
      const result = await ctx.log.current();
      assert.deepEqual(result, attempt);
    });

    it('current() devuelve el último intento in_progress ignorando los cerrados', async () => {
      const closed = { ...newAttempt('ej-001', new Date()), status: /** @type {const} */ ('solved'),
        finishedAt: new Date().toISOString() };
      const open = newAttempt('ej-002', new Date());
      await ctx.log.save(closed);
      await ctx.log.save(open);
      const result = await ctx.log.current();
      assert.equal(result?.exerciseId, 'ej-002');
    });

    it('current() devuelve undefined si todos los intentos están cerrados', async () => {
      const closed = { ...newAttempt('ej-001', new Date()), status: /** @type {const} */ ('given_up'),
        finishedAt: new Date().toISOString() };
      await ctx.log.save(closed);
      const result = await ctx.log.current();
      assert.equal(result, undefined);
    });

    it('list() devuelve todos los intentos guardados en orden', async () => {
      const a1 = newAttempt('ej-001', new Date());
      const a2 = newAttempt('ej-002', new Date());
      await ctx.log.save(a1);
      await ctx.log.save(a2);
      const result = await ctx.log.list();
      assert.equal(result.length, 2);
      assert.equal(result[0].exerciseId, 'ej-001');
      assert.equal(result[1].exerciseId, 'ej-002');
    });

    it('list() devuelve array vacío si no hay intentos', async () => {
      const result = await ctx.log.list();
      assert.deepEqual(result, []);
    });
  });
}
