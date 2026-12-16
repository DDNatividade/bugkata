# Plan de construcción por fases

Cada fase termina con `npm run check` en verde y sus criterios cumplidos. Una fase por rama o PR.

## F0 — Esqueleto y comprobaciones (HECHA)
- Monorepo con workspaces, ESLint, tsc --checkJs, dependency-cruiser, c8 (80 %), hook antes de commit y CI.
- Dominio: `Exercise` (zod), `Attempt`, `TestResult` (formato Exercism v2). Caso de uso `startExercise`.

## F1 — Adaptadores locales
- `FsVaultRepository`: lee `exercises/<id>/exercise.json` de la bóveda clonada (ruta por `BUGKATA_VAULT`), valida con `parseExercise`, lee `bug.patch`.
- `JsonlAttemptLog`: guarda intentos en `~/.bugkata/attempts.jsonl`; `current()` devuelve el último abierto.
- `SystemClock`.
- Criterios: tests de contrato por puerto con carpetas temporales; un `exercise.json` inválido da un error legible con el campo culpable.

## F2 — Workspace
- `GitWorkspace.materialize(exercise, patch)`: clona `base.repo` en caché, hace checkout de `base.ref`, copia a `.work/<id>`, aplica el parche con `git apply`, borra `.git` y hace `git init` + commit inicial.
- Criterios: `git log` en la carpeta tiene 1 commit; `git diff` no muestra nada; si el parche no aplica, error claro.

## F3 — Runner de CAP y CLI completa
- Comprobar primero cómo ejecuta tests `capire/bookshop` (framework y comando) y dejarlo en un ADR.
- `CapTestRunner.run(workdir)`: instala dependencias si faltan, ejecuta los tests con tiempo límite (60 s), traduce a `TestResult`.
- Casos de uso `requestHint`, `checkAttempt`, `giveUp`, `completeAttempt` (escribe postmortem en Markdown para Obsidian), `listExercises`, `stats`. Conectados a la CLI.
- Primer ejercicio CAP escrito a mano en la bóveda (categoría `consulta_filtro_odata`).
- Criterios: recorrido completo `start → hint → check (falla) → arreglo → check (pasa) → done` probado de extremo a extremo.

## F4 — Runner de UI5
- Base: app final del UI5 Walkthrough (JavaScript), versión fijada.
- Comprobar el formato de informe de ui5-test-runner y documentarlo en un ADR.
- `Ui5TestRunner.run(workdir)` con Chromium sin interfaz, tiempo límite 120 s.
- Primer ejercicio UI5 a mano (categoría `binding_modelo_ui`).

## F5 — Validador
- Caso de uso `validateExercise`: (1) base pasa todo, (2) base + bug falla `targetTest` y el resto pasa, (3) base + bug + solución pasa todo.
- Comando `bugkata validate <ruta>`; workflow en la bóveda que valida cada ejercicio nuevo.

## F6 — Generador con IA
- Puerto `LlmClient`; adaptador compatible con la API de OpenAI configurado para DeepSeek (comprobar compatibilidad antes).
- `apps/gen`: elige categoría y patrón de `research/issues_clasificados.jsonl`, pide ticket + parches + test + 3 pistas, valida con zod y con `validateExercise`, y solo entonces escribe en la bóveda.
- Criterios: nada sin validar entra en la bóveda; tests con un doble del LLM.
