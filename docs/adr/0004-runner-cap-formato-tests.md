# ADR 0004 — Formato de tests y comando de ejecución en ejercicios CAP

Estado: **aceptada — Opción B (jest)** (2026-12-16)

## Contexto

F3 requiere implementar `CapTestRunner.run(workdir)` que ejecuta los tests de un
ejercicio CAP y traduce el resultado a `TestResult`. El plan dice:

> "Comprobar primero cómo ejecuta tests `capire/bookshop` (framework y comando)
> y dejarlo en un ADR."

## Lo encontrado en `capire/bookshop` (commit HEAD, diciembre 2026)

| Aspecto | Hallazgo |
|---|---|
| Script `test` en package.json | **No existe** |
| Framework en el test file | Globals de **Jest** (`beforeAll`, `afterAll`, `test`) — no `node:test` |
| Dependencias de test | Solo `@cap-js/sqlite` (no jest, no `@cap-js/cds-test`) |
| Único fichero de test | `test/admin-service.test.cjs` (CJS, no ESM) |
| Comando estándar SAP CAP | `cds test` vía `@sap/cds-dk` global, o `npx jest` |

El ecosistema CAP 9+ usa opcionalmente `@cap-js/cds-test` (binario `chest`) que
envuelve jest / mocha / vitest / `node:test` según configuración.

**Conclusión**: el bookshop no tiene un comando de test autocontenido. Para
ejecutar su test existente se necesitaría jest instalado (globalmente o como devDep).

## El dilema

Los ejercicios bugkata usan el bookshop como *base de código* (ruta git + ref),
pero los **ficheros de test los escribe bugkata**, no el bookshop. Hay dos opciones:

### Opción A — Tests en `node:test` (sin jest)

Los tests de cada ejercicio se escriben con `node:test` (`before`/`after`, no
`beforeAll`/`afterAll`). El fichero sería `.test.js` (ESM).

- Comando: `node --test 'test/**/*.test.js'` con timeout
- Salida: texto del reporter de `node:test`; fácil de parsear con regex
- Dependencias en work dir: solo `@sap/cds` + `@cap-js/sqlite`
- Sin jet, sin herramientas extra
- **Riesgo**: el estudiante aprende un estilo de test diferente al que vería en
  un proyecto CAP real (que suele usar jest o `@cap-js/cds-test`)

### Opción B — Tests en Jest

Los tests de cada ejercicio se escriben con jest (`beforeAll`/`afterAll`, `expect`).

- Comando: `npx jest --json --testPathPattern='test/'`
- Salida: JSON estructurado de jest; mapeo a `TestResult` directo
- Dependencias: añadir `jest` como devDep en la plantilla del ejercicio
- Fiel al ecosistema CAP real
- **Coste**: `npm install` tarda más; jest añade ~5 MB al work dir

## Decisión requerida

¿Cuál es el estilo de test que quieres para los ejercicios CAP?

- **Opción A** (node:test) → más simple de implementar, menos auténtico
- **Opción B** (jest) → más parecido a un proyecto CAP real, más dependencias

La elección afecta directamente a cómo se implementa `CapTestRunner` y a cómo
se escriben los ejercicios en la bóveda.
