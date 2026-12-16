/** @returns {any} */
export function validExercise(overrides = {}) {
  return {
    id: 'cap-filtro-001', stack: 'cap', category: 'consulta_filtro_odata', difficulty: 2,
    timeboxMinutes: 25, base: { repo: 'https://github.com/capire/bookshop', ref: 'abcdef1' },
    ticket: 'El listado de libros de un autor muestra libros de otros autores.',
    hints: ['Mira la consulta.', 'Revisa el where.', 'El parámetro no se aplica.'],
    targetTest: 'filtra por autor', ...overrides
  };
}
