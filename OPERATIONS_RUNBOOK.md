# OPERATIONS RUNBOOK – Fly.io

- **Error Config.app of type string**: asegúrate `app = "nombre"` (no objetos).
- **Build no genera dist**: correr `npx tsc --build` y verificar `outDir` en tsconfig.
- **/health falla**: revisar `index.ts` y que el listener use `0.0.0.0` y puerto `3000`.
- **Rutas muertas**: ejecutar `node SCRIPTS/scan-dead-paths.mjs` y corregir imports relativos.
