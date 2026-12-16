# Reglas para desarrollar bugkata (léelas antes de cada tarea)

## Qué es
Herramienta de línea de comandos para practicar depuración sin IA sobre SAP CAP y UI5.
Diseño y decisiones: `docs/adr/`. Plan por fases con criterios de aceptación: `docs/PLAN.md`.
Trabaja solo en la fase en curso. No adelantes fases.

## Forma de trabajar
- TDD estricto: test que falla, verlo fallar, código mínimo, verlo pasar, refactor. (Skill test-driven-development de Superpowers.)
- Antes de decir que algo está hecho: `npm run check` en verde y pegar la salida. (Skill verification-before-completion.)
- Commits pequeños, uno por paso del plan, mensaje en español.
- Si algo del plan resulta falso al comprobarlo (p. ej. cómo ejecuta tests capire/bookshop), para, documenta lo encontrado en un ADR nuevo y pregunta.

## Arquitectura (la hace cumplir dependency-cruiser)
- Hexagonal. `packages/core`: dominio, puertos y casos de uso. Sin E/S, sin importar adaptadores ni apps.
- `packages/adapters`: implementaciones de puertos (fs, git, runners, LLM). Cada adaptador tiene tests de contrato contra su puerto.
- `apps/cli` y `apps/gen`: composición y entrada. Sin lógica de negocio.
- Inyección de dependencias por fábricas `makeX({ deps })`. Nada de singletons ni estado global.

## Código
- JavaScript ESM + JSDoc con tipos; `tsc --checkJs` estricto debe pasar.
- Funciones pequeñas: complejidad ≤ 8, ≤ 40 líneas, ≤ 3 parámetros (ESLint lo exige).
- Validación de datos externos con zod en el borde (al leer ficheros o respuestas del LLM).
- Mensajes al usuario en español.

## Hooks
- `.claude/settings.json` define un hook Stop que ejecuta `npm run check`: no puedes terminar con el check en rojo. No lo desactives.

## Prohibido
- Relajar umbrales o reglas de ESLint, dependency-cruiser, c8 o tsconfig sin un ADR aprobado por Dani.
- `eslint-disable`, `@ts-ignore`, `@ts-expect-error` o tests `skip`/`todo` para pasar el check.
- Modificar un test existente para que pase: si un test está mal, explícalo y pide permiso antes de tocarlo.
- Tests que no comprueban nada (assert trivial) o que solo comprueban mocks.
- Mostrar en la CLI el contenido de `bug.patch` o `solution.patch`, o cualquier dato que delate la causa del bug.
- Llamadas reales a red o al LLM en los tests: se usan dobles del puerto.
