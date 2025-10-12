# Backend — Deploy en Render (gratis)
## Requisitos mínimos
- `process.env.PORT` en listener
- Endpoint `GET /health` -> 200 { ok: true }
- CORS restringido por `ALLOWED_ORIGINS`
- `DATABASE_URL` proporcionada por Render (Postgres free)

## Snippets recomendados
- Ver `snippets/cors.js`
- Ver `snippets/health.js`
- Ver `snippets/port.js`
