import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseExercise } from '../src/domain/exercise.js';
import { validExercise } from './fixtures.js';

test('acepta un ejercicio válido', () => {
  assert.equal(parseExercise(validExercise()).id, 'cap-filtro-001');
});
test('rechaza un stack desconocido', () => {
  assert.throws(() => parseExercise(validExercise({ stack: 'abap' })), /stack/);
});
test('exige exactamente 3 pistas', () => {
  assert.throws(() => parseExercise(validExercise({ hints: ['una pista'] })), /hints/);
});
test('rechaza campos no previstos', () => {
  assert.throws(() => parseExercise(validExercise({ solucion: 'x' })), /inválido/);
});
