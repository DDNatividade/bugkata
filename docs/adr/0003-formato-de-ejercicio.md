# ADR 0003 — Formato de ejercicio

Estado: aceptada (2026-12-16)

`exercises/<id>/` en la bóveda:
- `exercise.json` — validado por `ExerciseSchema` (packages/core/src/domain/exercise.js).
- `bug.patch` — introduce una sola causa raíz.
- `solution.patch` — se aplica sobre base + bug.
- `tests/` — test(s) que destapan el bug; `targetTest` nombra el que debe fallar.

Ideas tomadas de: BugLab (carpeta por ejercicio, 3 pistas progresivas, validar roto/solución), BugDojo (ticket antes del código), Wild Bug Hunt (una causa raíz), Exercism (results.json).
