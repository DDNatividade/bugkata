import { Command } from 'commander';

/** Comandos previstos; se implementan por fases (ver docs/PLAN.md). */
export function buildProgram() {
  const program = new Command('bugkata')
    .description('Depura bugs sembrados en CAP y UI5, sin IA.')
    .version('0.1.0');
  for (const [name, desc] of [
    ['list', 'Lista los ejercicios'], ['start <id>', 'Empieza un ejercicio'],
    ['hint', 'Pide la siguiente pista'], ['check', 'Pasa los tests'],
    ['give-up', 'Te rindes y cierras el intento'], ['done', 'Genera el postmortem'], ['stats', 'Tu historial']
  ]) {
    program.command(name).description(desc).action(() => {
      throw new Error(`"${name}" aún no está implementado (ver docs/PLAN.md).`);
    });
  }
  return program;
}
