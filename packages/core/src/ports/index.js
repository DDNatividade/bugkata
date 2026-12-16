/**
 * Puertos del hexágono. Solo contratos (JSDoc); las implementaciones viven en @bugkata/adapters.
 *
 * @typedef {import('../domain/exercise.js').Exercise} Exercise
 * @typedef {import('../domain/attempt.js').Attempt} Attempt
 * @typedef {import('../domain/test-result.js').TestResult} TestResult
 *
 * @typedef {object} ExerciseRepository  De dónde salen los ejercicios (la bóveda).
 * @property {() => Promise<Exercise[]>} list
 * @property {(id: string) => Promise<Exercise>} get
 * @property {(id: string) => Promise<string>} bugPatch     Nunca se muestra al usuario.
 *
 * @typedef {object} Workspace  Monta la carpeta de trabajo: base fijada + bug, sin historial git.
 * @property {(exercise: Exercise, bugPatch: string) => Promise<string>} materialize  Devuelve la ruta.
 * @property {(id: string) => string} workdirFor  Ruta determinista sin I/O.
 *
 * @typedef {object} TestRunner  Ejecuta los tests de un stack y devuelve un TestResult.
 * @property {(workdir: string) => Promise<TestResult>} run
 *
 * @typedef {object} AttemptLog  Persistencia de intentos.
 * @property {(attempt: Attempt) => Promise<void>} save
 * @property {() => Promise<Attempt | undefined>} current
 * @property {() => Promise<Attempt[]>} list
 *
 * @typedef {object} Clock
 * @property {() => Date} now
 */
export {};
