# CHECKLIST — Despliegue a Render.com (Full-stack $0)
**Versión:** v1 • **Fecha:** 2025-10-12T10:51:19.826739Z

> Marca cada ítem como PASS/FAIL con evidencia (URL/log/commit). No avances sin PASS.

## 0. Preparación
- [ ] Confirmar acceso GitHub a ambos repos y permisos de lectura en Render.
- [ ] Clonar repos localmente (o usar Codespaces).
- [ ] Crear carpeta `docs/deploy-proof/` en ambos repos para evidencias.
- [ ] Configurar Node 18/20 localmente para builds reproducibles.

## 1. Backend — Sanidad de proyecto
- [ ] `package.json` define `"start"` (ej. `node server.js` o `node dist/index.js`).
- [ ] El servidor usa `process.env.PORT || 5000` para escuchar el puerto.
- [ ] Crear/validar endpoint `GET /health` => `200 OK` con JSON `{{ "ok": true }}`.
- [ ] CORS: permitir solo el dominio del frontend Render (agregar variable `ALLOWED_ORIGINS`).
- [ ] Logging básico: consola con timestamps.
- [ ] Manejo de errores: middleware 500 con JSON estándar.
- [ ] `engines.node` en `package.json` (>=18.x).
- [ ] README: sección “Deploy on Render” con URL de producción (placeholder).

## 2. Backend — Base de datos
- [ ] Render PostgreSQL: activar desde panel al crear Web Service o como servicio aparte.
- [ ] `DATABASE_URL` leída desde `process.env.DATABASE_URL`.
- [ ] Migraciones (si aplica): comando `npm run db:migrate` o alternativa.
- [ ] Health DB: prueba de conexión al arranque (log no bloqueante).

## 3. Backend — Seguridad & Config
- [ ] Variables sensibles por entorno: nunca en repo.
- [ ] CORS dinámico por `ALLOWED_ORIGINS` (coma-separado).
- [ ] Rate limiting (bajo): por IP para `/api/*` (opcional en plan free).
- [ ] Helmet (seguridad headers) si es app HTTP tradicional.

## 4. Frontend — Sanidad
- [ ] `package.json` define `"build"`.
- [ ] Reemplazar URLs directas por `process.env.REACT_APP_API_URL`.
- [ ] 404 SPA: `static.json` para redirección a `/index.html` (CRA/React-Router).
- [ ] README: sección “Deploy on Render” con URL de prod y variable `REACT_APP_API_URL`.

## 5. Render — Servicios
- [ ] Crear **Web Service** desde repo backend, branch `main`.
- [ ] Build Command: `npm install && npm run build` (si build TS) o `npm install`.
- [ ] Start Command: `npm start` o `node server.js`.
- [ ] Añadir **PostgreSQL** y ligar `DATABASE_URL` al Web Service.
- [ ] Añadir `ALLOWED_ORIGINS` con dominio del frontend (a completar luego).
- [ ] Activar **autodeploy** al hacer `git push` a `main`.
- [ ] Guardar URL de producción: BACKEND_URL_PROD.

- [ ] Crear **Static Site** para el frontend.
- [ ] Build Command: `npm install && npm run build`.
- [ ] Publish Directory: `build`.
- [ ] Variables: `REACT_APP_API_URL=BACKEND_URL_PROD`.
- [ ] Guardar URL de producción: FRONTEND_URL_PROD.

## 6. Conectividad FE→BE
- [ ] Probar desde navegador: `FRONTEND_URL_PROD` carga bien.
- [ ] Abrir consola de navegador: no hay errores CORS.
- [ ] Probar fetch desde FE a `/health` del BE (status 200).

## 7. Validaciones funcionales mínimas
- [ ] Endpoint de rutas `/routes` responde (mock o real).
- [ ] Endpoint SSE `/stream` sostiene conexión (si implementado).
- [ ] Componente React consume API base vía `REACT_APP_API_URL`.
- [ ] Página muestra datos básicos y estado ✅ (verde).

## 8. CI/CD (opcional pero recomendado free)
- [ ] Añadir `gh-actions/backend-ci.yml` (build+lint).
- [ ] Añadir `gh-actions/frontend-ci.yml` (build+lint).
- [ ] Añadir badge en README con estado CI.

## 9. Entrega
- [ ] Registrar URLs definitivas de prod (FE/BE) en README de ambos repos.
- [ ] Subir capturas a `docs/deploy-proof/`.
- [ ] Completar informe “paso a prod” con fecha y commit SHA.
