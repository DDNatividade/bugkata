import { Command } from 'commander';

/** @param {string} name */
function notImplemented(name) {
  throw new Error(`"${name}" aún no está implementado (ver docs/PLAN.md).`);
}

/**
 * @param {any} name
 * @param {any} fn
 * @returns {any}
 */
function need(name, fn) {
  if (!fn) notImplemented(name);
  return fn;
}

/** @param {any} [deps] */
export function buildProgram(deps = {}) {
  const program = new Command('bugkata')
    .description('Depura bugs sembrados en CAP y UI5, sin IA.')
    .version('0.1.0');

  program.command('list').description('Lista los ejercicios')
    .action(() => listAction(deps));
  program.command('start <id>').description('Empieza un ejercicio')
    .action((id) => startAction(id, deps));
  program.command('hint').description('Pide la siguiente pista')
    .action(() => hintAction(deps));
  program.command('check').description('Pasa los tests')
    .action(() => checkAction(deps));
  program.command('give-up').description('Te rindes y cierras el intento')
    .action(() => giveUpAction(deps));
  program.command('done').description('Genera el postmortem')
    .action(() => doneAction(deps));
  program.command('stats').description('Tu historial')
    .action(() => statsAction(deps));

  return program;
}

/** @param {any} deps */
async function listAction(deps) {
  const exercises = await need('list', deps.listExercises)();
  if (exercises.length === 0) { console.log('No hay ejercicios en la bóveda.'); return; }
  for (const ex of exercises) {
    console.log(`${ex.id}  dificultad: ${ex.difficulty}  ${ex.category}  (${ex.timeboxMinutes} min)`);
  }
}

/**
 * @param {string} id
 * @param {any} deps
 */
async function startAction(id, deps) {
  const { ticket, timeboxMinutes, workdir } = await need('start', deps.startExercise)(id);
  console.log(`Tiempo límite: ${timeboxMinutes} min`);
  console.log(`Carpeta de trabajo: ${workdir}`);
  console.log(`\n${ticket}`);
}

/** @param {any} deps */
async function hintAction(deps) {
  const { hint, hintsLeft } = await need('hint', deps.requestHint)();
  console.log(`Pista: ${hint}`);
  console.log(`Pistas restantes: ${hintsLeft}`);
}

/** @param {any} deps */
async function checkAction(deps) {
  const { result, passed } = await need('check', deps.checkAttempt)();
  if (passed) { console.log('✓ ¡Tests pasados! Ejecuta `bugkata done` para el postmortem.'); return; }
  console.log('✗ Algunos tests fallan:');
  for (const t of result.tests) {
    if (t.status !== 'pass') console.log(`  ${t.name}: ${t.message ?? 'sin detalles'}`);
  }
}

/** @param {any} deps */
async function giveUpAction(deps) {
  const { exerciseId } = await need('give-up', deps.giveUp)();
  console.log(`Intento de ${exerciseId} cerrado. ¡A por el siguiente!`);
}

/** @param {any} deps */
async function doneAction(deps) {
  const { markdown, filename } = await need('done', deps.completeAttempt)();
  const write = deps._write ?? defaultWrite;
  await write(filename, markdown);
  console.log(`Postmortem guardado: ${filename}`);
}

/** @param {any} deps */
async function statsAction(deps) {
  const s = await need('stats', deps.stats)();
  console.log(`Total: ${s.total}  Resueltos: ${s.solved}  Rendidos: ${s.givenUp}  En curso: ${s.inProgress}`);
  console.log(`Pistas usadas: ${s.hintsTotal}  Checks totales: ${s.checksTotal}`);
}

/** @param {string} filename @param {string} content */
async function defaultWrite(filename, content) {
  const { writeFile } = await import('node:fs/promises');
  await writeFile(filename, content, 'utf8');
}
