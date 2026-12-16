import { z } from 'zod';

export const STACKS = /** @type {const} */ (['cap', 'ui5']);

export const CATEGORIES = /** @type {const} */ ([
  'consulta_filtro_odata', 'binding_modelo_ui', 'async_eventos_ciclo_vida',
  'modelo_datos_cds', 'autorizacion_seguridad', 'i18n_formatos',
  'errores_mensajes', 'validacion_entrada', 'comportamiento_controles',
  'testing_mocks', 'ficheros_media'
]);

export const ExerciseSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  stack: z.enum(STACKS),
  category: z.enum(CATEGORIES),
  difficulty: z.number().int().min(1).max(5),
  timeboxMinutes: z.number().int().min(5).max(60),
  base: z.object({ repo: z.string().url(), ref: z.string().min(7) }),
  ticket: z.string().min(20),
  hints: z.array(z.string().min(5)).length(3),
  targetTest: z.string().min(1),
  agansRule: z.number().int().min(1).max(9).optional(),
  source: z.array(z.string().url()).default([])
}).strict();

/** @typedef {z.infer<typeof ExerciseSchema>} Exercise */

/**
 * Valida datos crudos y devuelve un Exercise o lanza un error legible.
 * @param {unknown} raw
 * @returns {Exercise}
 */
export function parseExercise(raw) {
  const result = ExerciseSchema.safeParse(raw);
  if (!result.success) {
    const detail = result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Ejercicio inválido: ${detail}`);
  }
  return result.data;
}
