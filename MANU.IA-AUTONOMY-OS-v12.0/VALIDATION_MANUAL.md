# 📋 VALIDACIÓN MANUAL — MANU.IA v12.0

> ⚠️ **NO EJECUTES SCRIPTS. NO AUTOMATICES. HAZLO MANUAL. CON CONCIENCIA.**

> **Cada paso es una decisión. Cada archivo es una responsabilidad.**

---

### ✅ PASO 1: LIMPIEZA TOTAL DEL REPO

| Acción | ¿Por qué? | ¿Cómo? |
|-------|-----------|--------|
| Eliminar `.gitmodules` | Si existe, es un submódulo roto que bloquea el checkout | `rm -f .gitmodules` |
| Eliminar `.git/modules/ARBITRAGEXPLUS-IIII` | Es un residuo corrupto que no se limpia con `git submodule deinit` | `rm -rf .git/modules/ARBITRAGEXPLUS-IIII` |
| Eliminar `manifest.json` | Es un archivo obsoleto que confunde a Fly.io | `rm -f manifest.json` |
| Eliminar `package-lock.json` | Puede estar desincronizado o corrupto | `rm -f package-lock.json` |

> ✅ **No uses `git clean`. No uses `npm ci`.**  
> **Elimina manualmente. Con tu mano. Con tu decisión.**

---

### ✅ PASO 2: VERIFICAR ARCHIVOS CRÍTICOS

| Archivo | ¿Qué debe contener? | ¿Cómo verificar? |
|--------|---------------------|------------------|
| `fly.toml` | `app = "arbitragexplus-api"` + `[build] builder = "heroku/builder:22"` + `timeout = 1800` | Abre el archivo. No copies. Escribe o pega desde `FLY_TOML_TEMPLATE.txt` |
| `package.json` | `"name": "arbitragexplus-api"`, `"main": "server.js"`, `"dependencies": { "express": "^4.18.2" }` | Abre el archivo. Usa [jsonlint.com](https://jsonlint.com) para validar sintaxis |
| `server.js` | Debe tener `express()`, `app.get(\'/\')`, `app.listen(8080)` | Abre el archivo. Copia desde `SERVER_JS_TEMPLATE.js` |
| `.github/workflows/deploy.yml` | Dos veces: `uses: actions/checkout@v4` + `with: submodules: false` | Abre el archivo. Busca cada `actions/checkout@v4`. Asegúrate de que `submodules: false` esté debajo. |

> ✅ **No copies de otro repo. No copies de scripts.**  
> **Abre cada archivo. Revisa cada línea. Asegúrate de que sea correcta.**

---

### ✅ PASO 3: GENERAR ARCHIVOS NUEVOS

| Archivo | Comando | ¿Por qué? |
|--------|---------|-----------|
| `package.json` | `npm init -y` | Genera estructura básica |
| `package-lock.json` | `npm install express` | Genera lock file sincronizado con package.json |
| `server.js` | Copia desde `SERVER_JS_TEMPLATE.js` | Asegura que la app tenga un punto de entrada válido |

> ✅ **No uses `npm ci`. Usa `npm install`.**  
> ✅ **No uses plantillas como reemplazo de entendimiento.**  
> ✅ **Cada línea que escribes es una decisión consciente.**

---

### ✅ PASO 4: VERIFICAR PERMISOS DE GITHUB

| Acción | ¿Por qué? | ¿Cómo? |
|-------|-----------|--------|
| Verificar permiso `workflow` | Sin él, GitHub rechaza el push de workflows | Ve a [https://github.com/settings/tokens](https://github.com/settings/tokens) → Genera un PAT con `workflow` y `repo` marcados |

> ✅ **Si usas SSH → asegúrate de que tu clave esté en tu cuenta de GitHub.**  
> ✅ **Si usas HTTPS → usa tu usuario + PAT (no tu contraseña).**

---

### ✅ PASO 5: COMMIT Y PUSH

| Acción | Comando | ¿Por qué? |
|-------|---------|-----------|
| Agregar cambios | `git add .` | Asegura que todos los archivos nuevos y modificados estén en el stage |
| Commit | `git commit -m "fix: limpieza total - builder corregido, submódulos eliminados, workflow ajustado - #MANU-DEPLOY"` | Mensaje claro, específico, con referencia de tarea |
| Push | `git push origin main` | Usa tu cuenta personal y tu PAT con permisos |

> ✅ **No uses `--force`. No uses `--no-verify`.**  
> ✅ **Cada push es una declaración de responsabilidad.**

---

### ✅ PASO 6: DISPARAR EL DEPLOY

| Acción | ¿Cómo? | ¿Por qué? |
|-------|--------|-----------|
| Ir a GitHub → Actions → “MANU Fly Ops (manual)” | Haz clic en “Run workflow” | El deploy no es automático. Es una decisión consciente |
| Seleccionar rama: `main` | ✔️ | Asegura que estás desplegando lo correcto |
| Seleccionar `run_deploy: true` | ✔️ | Activa el paso de despliegue |
| Hacer clic en “Run workflow” | ✔️ | Tu decisión activa la producción |

---

### ✅ PASO 7: MONITOREAR LOS LOGS

| ¿Qué buscar? | ¿Qué significa? |
|--------------|-----------------|
| `==> Building image with Buildpacks` | El sistema está construyendo |
| `=> Using heroku/builder:22` | ✅ ¡Correcto! El builder es moderno |
| `App is now live at: https://arbitragexplus-api.fly.dev` | ✅ ¡ÉXITO! La app está en producción |
| `ERROR: This builder image (heroku/buildpacks:20) has been sunset` | ❌ ¡FALLA! Vuelve al Paso 2 |
| `fatal: No url found for submodule path` | ❌ ¡FALLA! Vuelve al Paso 1 |

> ✅ **No saltes logs. No ignores errores. Lee cada línea.**

