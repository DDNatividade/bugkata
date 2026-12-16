# ADR 0001 — Arquitectura hexagonal y stack

Estado: aceptada (2026-12-16)

- Herramienta de línea de comandos, sin web ni backend como servicio: un solo usuario, datos locales. Gatillo para web: otro usuario o práctica desde el móvil.
- Hexagonal: núcleo puro + adaptadores por stack (CAP, UI5) y por proveedor de IA.
- Node LTS, JavaScript ESM + JSDoc con `tsc --checkJs`, workspaces de npm, commander, zod, `node:test`, c8, ESLint, dependency-cruiser.
- Formato de resultados inspirado en la interfaz de test runners de Exercism (v2) para poder montar una web encima sin rehacer nada.
