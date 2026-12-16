import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeListExercises } from '../src/use-cases/list-exercises.js';
import { validExercise } from './fixtures.js';

test('devuelve la lista de ejercicios del repositorio', async () => {
  const ex = validExercise();
  const deps = { repo: { list: async () => [ex] } };
  const result = await makeListExercises(deps)();
  assert.equal(result.length, 1);
  assert.equal(result[0].id, ex.id);
});

test('devuelve lista vacía si el repositorio no tiene ejercicios', async () => {
  const deps = { repo: { list: async () => [] } };
  const result = await makeListExercises(deps)();
  assert.deepEqual(result, []);
});
