# ADR 0002 — Ocultar la solución

Estado: aceptada (2026-12-16)

- Dos repositorios: `bugkata` (público, herramienta) y `bugkata-vault` (privado, ejercicios con parche del bug y solución).
- `start` monta una carpeta nueva con `git init` limpio: sin historial, `git diff` no delata el bug.
- Es fricción, no criptografía: Dani tiene acceso a la bóveda y se compromete a no abrirla.
- El generador escribe en la bóveda con fusión automática si la validación pasa, para no tener que abrir PRs.
