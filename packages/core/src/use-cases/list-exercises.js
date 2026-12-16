/**
 * @param {{ repo: import('../ports/index.js').ExerciseRepository }} deps
 */
export function makeListExercises({ repo }) {
  return async function listExercises() {
    return repo.list();
  };
}
