# bugkata

Práctica diaria de depuración **sin IA** sobre SAP CAP y SAP UI5: ejercicios con un bug sembrado, un ticket con el síntoma, tests y tres pistas.

Estado: F0 (esqueleto). Plan: `docs/PLAN.md`. Decisiones: `docs/adr/`.

## Requisitos (Linux Mint)
- Node LTS (`nvm install && nvm use` lee `.nvmrc`), git.
- Para ejercicios CAP: `npm i -g @sap/cds-dk`. Para UI5: Chromium.

## Uso del repositorio
```sh
npm install      # instala y activa el hook antes de commit
npm run check    # lint + tipos + arquitectura + tests con cobertura
```
